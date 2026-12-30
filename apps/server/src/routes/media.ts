import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { sha256 } from '../lib/security.js';
import { type AuthedRequest, requireAuth, requireCsrf } from '../middleware/auth.js';
import { processExportJob, processGenerationJob } from '../jobs/queue.js';
import { getProviderCapabilities } from '../providers/registry.js';
import {
  createStorageKey,
  deleteManagedFile,
  getDirectorySizeBytes,
  isAllowedUpload,
  resolveStoragePath,
  writeManagedFile,
} from '../services/storage.js';

export const mediaRouter = Router();

// Public health check
mediaRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', freeFirst: true, paidProvidersEnabled: false });
});

mediaRouter.use(requireAuth, requireCsrf);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

mediaRouter.get('/providers/capabilities', async (_req, res, next) => {
  try {
    const capabilities = await getProviderCapabilities();
    res.json({ capabilities });
  } catch (err) {
    next(err);
  }
});

mediaRouter.get('/system/capabilities', async (_req, res, next) => {
  try {
    const [capabilities, storageUsedBytes] = await Promise.all([
      getProviderCapabilities(),
      getDirectorySizeBytes(),
    ]);
    res.json({ capabilities, storageUsedBytes });
  } catch (err) {
    next(err);
  }
});

mediaRouter.get('/assets', async (req: AuthedRequest, res, next) => {
  try {
    const assets = await prisma.asset.findMany({
      where: { userId: req.auth!.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ assets });
  } catch (err) {
    next(err);
  }
});

mediaRouter.post('/assets/upload', upload.single('file'), async (req: AuthedRequest, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No file uploaded.' });
      return;
    }
    if (!isAllowedUpload(file.mimetype, file.originalname)) {
      res.status(400).json({ error: 'Unsupported file type or extension.' });
      return;
    }
    const ext = path.extname(file.originalname).toLowerCase();
    const storageKey = createStorageKey('uploads', ext);
    await writeManagedFile(storageKey, file.buffer);

    const origin = req.body?.mediaOrigin === 'IMPORTED' ? 'IMPORTED' : 'UPLOADED_REF';
    const asset = await prisma.asset.create({
      data: {
        userId: req.auth!.userId,
        name: file.originalname.slice(0, 120),
        mimeType: file.mimetype,
        sizeBytes: file.size,
        sha256Hash: sha256(file.buffer),
        storageKey,
        mediaOrigin: origin,
      },
    });
    res.status(201).json({ asset });
  } catch (err) {
    next(err);
  }
});

mediaRouter.get('/assets/:id/stream', async (req: AuthedRequest, res, next) => {
  try {
    const asset = await prisma.asset.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!asset) {
      res.status(404).json({ error: 'Asset not found.' });
      return;
    }
    const filePath = resolveStoragePath(asset.storageKey);
    res.setHeader('Content-Type', asset.mimeType);
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    next(err);
  }
});

mediaRouter.delete('/assets/:id', async (req: AuthedRequest, res, next) => {
  try {
    const asset = await prisma.asset.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!asset) {
      res.status(404).json({ error: 'Asset not found.' });
      return;
    }
    await prisma.asset.delete({ where: { id: asset.id } });
    await deleteManagedFile(asset.storageKey);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

const GenerationSchema = z.object({
  projectId: z.string().min(1),
  sceneId: z.string().optional(),
  prompt: z.string().min(1).max(3000),
  providerId: z.string().default('mock-sample'),
  durationSec: z.coerce.number().int().min(1).max(15).default(3),
  idempotencyKey: z.string().max(120).optional(),
});

mediaRouter.post('/generations', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = GenerationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid generation request.' });
      return;
    }
    if (parsed.data.providerId === 'gemini-omni-paid') {
      res.status(403).json({ error: 'Paid video providers are disabled by free-first policy.' });
      return;
    }
    const project = await prisma.project.findFirst({ where: { id: parsed.data.projectId, userId: req.auth!.userId } });
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const generation = await prisma.generation.create({
      data: { userId: req.auth!.userId, projectId: project.id, sceneId: parsed.data.sceneId ?? null },
    });
    const version = await prisma.generationVersion.create({
      data: {
        generationId: generation.id,
        version: 1,
        originalPrompt: parsed.data.prompt,
        finalPrompt: parsed.data.prompt,
        providerId: parsed.data.providerId,
        mediaOrigin: 'MOCK_SAMPLE',
        durationSec: parsed.data.durationSec,
        status: 'queued',
      },
    });
    const job = await prisma.generationJob.create({
      data: {
        userId: req.auth!.userId,
        versionId: version.id,
        providerId: parsed.data.providerId,
        idempotencyKey: parsed.data.idempotencyKey,
        status: 'queued',
      },
    });

    // Run job synchronously when requested in test header, otherwise asynchronously in background.
    if (req.headers['x-run-sync'] === 'true') {
      await processGenerationJob(job.id);
    } else {
      setImmediate(() => {
        void processGenerationJob(job.id);
      });
    }

    const refreshed = await prisma.generationJob.findUnique({ where: { id: job.id }, include: { version: true } });
    res.status(201).json({ job: refreshed });
  } catch (err) {
    next(err);
  }
});

mediaRouter.get('/generations/:id', async (req: AuthedRequest, res, next) => {
  try {
    const job = await prisma.generationJob.findFirst({
      where: { id: String(req.params.id), userId: req.auth!.userId },
      include: { version: true },
    });
    if (!job) {
      res.status(404).json({ error: 'Generation job not found.' });
      return;
    }
    res.json({ job });
  } catch (err) {
    next(err);
  }
});

mediaRouter.post('/projects/:id/exports', async (req: AuthedRequest, res, next) => {
  try {
    const project = await prisma.project.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const resolution = req.body?.resolution === '1080p' ? '1080p' : '720p';
    const exportJob = await prisma.exportJob.create({
      data: { userId: req.auth!.userId, projectId: project.id, resolution, status: 'queued' },
    });
    if (req.headers['x-run-sync'] === 'true') {
      await processExportJob(exportJob.id);
    } else {
      setImmediate(() => {
        void processExportJob(exportJob.id);
      });
    }
    const refreshed = await prisma.exportJob.findUnique({ where: { id: exportJob.id } });
    res.status(201).json({ exportJob: refreshed });
  } catch (err) {
    next(err);
  }
});

mediaRouter.get('/history/prompts', async (req: AuthedRequest, res, next) => {
  try {
    const history = await prisma.promptHistory.findMany({
      where: { userId: req.auth!.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ history });
  } catch (err) {
    next(err);
  }
});

mediaRouter.get('/history/resources', async (req: AuthedRequest, res, next) => {
  try {
    const logs = await prisma.resourceUsageLog.findMany({
      where: { userId: req.auth!.userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});
