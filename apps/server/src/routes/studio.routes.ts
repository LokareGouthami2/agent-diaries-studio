import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { requireAuth, type AuthRequest } from '../middleware/auth.js';
import { estimateVideoCostUsd, getUsageSummary, reserveBudget } from '../services/spending.service.js';
import { hasValidImageMagicBytes, storageService } from '../services/storage.service.js';

export const studioRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

const ALLOWED_UPLOAD_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'video/mp4',
  'audio/wav',
  'audio/mpeg',
]);

studioRouter.use(requireAuth);

// --- Projects ---
studioRouter.get('/projects', async (req: AuthRequest, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.auth!.userId, deletedAt: null },
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { scenes: true } } },
    });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

const projectCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  projectType: z.string().trim().max(60).optional(),
  aspectRatio: z.enum(['16:9', '9:16']).optional(),
  synopsis: z.string().max(1000).optional(),
  styleId: z.string().optional(),
});

studioRouter.post('/projects', async (req: AuthRequest, res, next) => {
  try {
    const parsed = projectCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid project payload.', issues: parsed.error.issues });
      return;
    }

    const project = await prisma.project.create({
      data: {
        userId: req.auth!.userId,
        title: parsed.data.title,
        projectType: parsed.data.projectType ?? 'Short Film',
        aspectRatio: parsed.data.aspectRatio ?? '16:9',
        synopsis: parsed.data.synopsis ?? '',
        styleId: parsed.data.styleId ?? null,
        story: {
          create: {
            title: parsed.data.title,
            concept: parsed.data.synopsis ?? '',
            actsJson: JSON.stringify([
              { label: 'ACT I · BEGINNING', heading: 'Setup', summary: '' },
              { label: 'ACT II · DISCOVERY', heading: 'Turn', summary: '' },
              { label: 'ACT III · ENDING', heading: 'Resolution', summary: '' },
            ]),
          },
        },
      },
    });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

studioRouter.delete('/projects/:id', async (req: AuthRequest, res, next) => {
  try {
    await prisma.project.updateMany({
      where: { id: String(req.params.id), userId: req.auth!.userId },
      data: { deletedAt: new Date(), status: 'Archived' },
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// --- Characters ---
studioRouter.get('/characters', async (req: AuthRequest, res, next) => {
  try {
    const characters = await prisma.character.findMany({
      where: { userId: req.auth!.userId, archivedAt: null },
      include: { references: { include: { asset: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ characters });
  } catch (err) {
    next(err);
  }
});

const characterCreateSchema = z.object({
  name: z.string().trim().min(1).max(100),
  role: z.string().max(40).optional(),
  shortDescription: z.string().max(500).optional(),
  hairAndFace: z.string().max(300).optional(),
  wardrobe: z.string().max(300).optional(),
  keyProp: z.string().max(200).optional(),
  movementAndVoice: z.string().max(300).optional(),
});

studioRouter.post('/characters', async (req: AuthRequest, res, next) => {
  try {
    const parsed = characterCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid character payload.', issues: parsed.error.issues });
      return;
    }

    const code = `CHR-${Math.floor(100 + Math.random() * 899)}`;
    const character = await prisma.character.create({
      data: {
        userId: req.auth!.userId,
        code,
        name: parsed.data.name,
        role: parsed.data.role ?? 'Protagonist',
        shortDescription: parsed.data.shortDescription ?? '',
        hairAndFace: parsed.data.hairAndFace ?? '',
        wardrobe: parsed.data.wardrobe ?? '',
        keyProp: parsed.data.keyProp ?? '',
        movementAndVoice: parsed.data.movementAndVoice ?? '',
      },
    });
    res.status(201).json({ character });
  } catch (err) {
    next(err);
  }
});

// --- Scenes ---
studioRouter.get('/projects/:projectId/scenes', async (req: AuthRequest, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: String(req.params.projectId), userId: req.auth!.userId, deletedAt: null },
    });
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const scenes = await prisma.scene.findMany({
      where: { projectId: project.id },
      orderBy: { sceneNumber: 'asc' },
      include: {
        generations: {
          include: {
            versions: {
              orderBy: { versionNumber: 'desc' },
              include: { outputAsset: true },
            },
          },
        },
      },
    });
    res.json({ scenes });
  } catch (err) {
    next(err);
  }
});

const sceneCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  summary: z.string().max(1000).optional(),
  visualPrompt: z.string().max(2000).optional(),
  durationSec: z.number().int().min(3).max(15).optional(),
  aspectRatio: z.enum(['16:9', '9:16']).optional(),
  resolution: z.enum(['360p', '720p', '1080p', '4K']).optional(),
});

studioRouter.post('/projects/:projectId/scenes', async (req: AuthRequest, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: String(req.params.projectId), userId: req.auth!.userId, deletedAt: null },
    });
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    const parsed = sceneCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid scene payload.', issues: parsed.error.issues });
      return;
    }

    const count = await prisma.scene.count({ where: { projectId: project.id } });
    const scene = await prisma.scene.create({
      data: {
        projectId: project.id,
        sceneNumber: count + 1,
        title: parsed.data.title,
        summary: parsed.data.summary ?? '',
        visualPrompt: parsed.data.visualPrompt ?? '',
        durationSec: parsed.data.durationSec ?? 5,
        aspectRatio: parsed.data.aspectRatio ?? project.aspectRatio,
        resolution: parsed.data.resolution ?? '720p',
      },
    });
    res.status(201).json({ scene });
  } catch (err) {
    next(err);
  }
});

// --- Asset Upload & Auth-Gated Streaming / Download ---
studioRouter.get('/assets', async (req: AuthRequest, res, next) => {
  try {
    const assets = await prisma.asset.findMany({
      where: { userId: req.auth!.userId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ assets });
  } catch (err) {
    next(err);
  }
});

studioRouter.post('/assets/upload', upload.single('file'), async (req: AuthRequest, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'No file provided.' });
      return;
    }
    if (!ALLOWED_UPLOAD_MIMES.has(file.mimetype)) {
      res.status(400).json({ error: `Unsupported MIME type: ${file.mimetype}` });
      return;
    }
    if (file.mimetype.startsWith('image/') && !hasValidImageMagicBytes(file.buffer, file.mimetype)) {
      res.status(400).json({ error: 'File contents do not match declared image format.' });
      return;
    }

    const stored = await storageService.saveBuffer('uploads', file.originalname, file.buffer);
    const asset = await prisma.asset.create({
      data: {
        userId: req.auth!.userId,
        name: file.originalname,
        kind: file.mimetype.startsWith('video/')
          ? 'video-clip'
          : file.mimetype.startsWith('audio/')
            ? 'audio'
            : 'character-ref',
        folder: 'Uploads',
        mimeType: file.mimetype,
        sizeBytes: stored.sizeBytes,
        storageKey: stored.storageKey,
        sha256Hash: stored.sha256Hash,
      },
    });
    res.status(201).json({ asset });
  } catch (err) {
    next(err);
  }
});

studioRouter.get('/assets/:id/stream', async (req: AuthRequest, res, next) => {
  try {
    const asset = await prisma.asset.findFirst({
      where: { id: String(req.params.id), userId: req.auth!.userId, deletedAt: null },
    });
    if (!asset) {
      res.status(404).json({ error: 'Asset not found.' });
      return;
    }

    const size = await storageService.getSize(asset.storageKey);
    if (req.query.download === '1') {
      res.setHeader('Content-Disposition', `attachment; filename="${asset.name.replace(/"/g, '')}"`);
    }
    const range = req.headers.range;
    if (range) {
      const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
      const start = Number.parseInt(startStr, 10) || 0;
      const end = endStr ? Math.min(Number.parseInt(endStr, 10), size - 1) : size - 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': end - start + 1,
        'Content-Type': asset.mimeType,
      });
      storageService.createReadStream(asset.storageKey, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Length': size,
      'Content-Type': asset.mimeType,
      'Accept-Ranges': 'bytes',
    });
    storageService.createReadStream(asset.storageKey).pipe(res);
  } catch (err) {
    next(err);
  }
});

// --- Generation Jobs & Spending Control ---
const estimateSchema = z.object({
  durationSec: z.number().int().min(3).max(15),
  resolution: z.enum(['360p', '720p', '1080p', '4K']),
});

studioRouter.post('/generations/estimate', async (req: AuthRequest, res) => {
  const parsed = estimateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid estimate input.' });
    return;
  }
  const usage = await getUsageSummary(req.auth!.userId);
  const estimatedCostUsd = estimateVideoCostUsd(parsed.data.durationSec, parsed.data.resolution);
  res.json({
    estimatedCostUsd: usage.mockMode ? 0 : estimatedCostUsd,
    simulatedReferenceCostUsd: estimatedCostUsd,
    isSimulated: usage.mockMode,
    remainingDailyUsd: usage.remainingDailyUsd,
  });
});

const generateSchema = z.object({
  sceneId: z.string().min(1),
  prompt: z.string().trim().min(1).max(2000),
  durationSec: z.number().int().min(3).max(15),
  resolution: z.enum(['360p', '720p', '1080p', '4K']),
  aspectRatio: z.enum(['16:9', '9:16']),
  idempotencyKey: z.string().min(4).max(120).optional(),
});

studioRouter.post('/generations', async (req: AuthRequest, res, next) => {
  try {
    const parsed = generateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid generation request.', issues: parsed.error.issues });
      return;
    }

    if (parsed.data.idempotencyKey) {
      const existingJob = await prisma.generationJob.findUnique({
        where: { idempotencyKey: parsed.data.idempotencyKey },
        include: { version: true },
      });
      if (existingJob) {
        res.json({ version: existingJob.version, job: existingJob, deduplicated: true });
        return;
      }
    }

    const scene = await prisma.scene.findUnique({
      where: { id: parsed.data.sceneId },
      include: { project: true },
    });
    if (!scene || scene.project.userId !== req.auth!.userId) {
      res.status(404).json({ error: 'Scene not found.' });
      return;
    }

    const settings = await prisma.appSetting.findUnique({ where: { userId: req.auth!.userId } });
    const isSimulated = env.mockMode || (settings?.mockMode ?? true);
    const estimatedUsd = estimateVideoCostUsd(parsed.data.durationSec, parsed.data.resolution);

    let generation = await prisma.generation.findFirst({ where: { sceneId: scene.id } });
    if (!generation) {
      generation = await prisma.generation.create({
        data: { projectId: scene.projectId, sceneId: scene.id },
      });
    }

    const existingCount = await prisma.generationVersion.count({ where: { generationId: generation.id } });
    const version = await prisma.generationVersion.create({
      data: {
        generationId: generation.id,
        versionNumber: existingCount + 1,
        originalPrompt: parsed.data.prompt,
        finalProviderPrompt: `[${isSimulated ? 'MOCK' : 'LIVE'} · gemini-omni-1.2-flash] ${parsed.data.prompt}`,
        providerId: isSimulated ? 'mock' : 'gemini',
        modelId: 'gemini-omni-1.2-flash',
        resolution: parsed.data.resolution,
        durationSec: parsed.data.durationSec,
        aspectRatio: parsed.data.aspectRatio,
        status: 'QUEUED',
        estimatedCostUsd: isSimulated ? 0 : estimatedUsd,
        isSimulated,
      },
    });

    await reserveBudget({
      userId: req.auth!.userId,
      versionId: version.id,
      estimatedUsd: isSimulated ? 0 : estimatedUsd,
      isSimulated,
      description: `${scene.project.title} — Scene ${scene.sceneNumber} v${version.versionNumber}`,
    });

    const job = await prisma.generationJob.create({
      data: {
        versionId: version.id,
        idempotencyKey: parsed.data.idempotencyKey,
        status: 'QUEUED',
      },
    });

    await prisma.promptHistory.create({
      data: {
        versionId: version.id,
        projectId: scene.projectId,
        projectTitle: scene.project.title,
        sceneTitle: `${String(scene.sceneNumber).padStart(2, '0')} · ${scene.title}`,
        prompt: parsed.data.prompt,
        modelId: 'gemini-omni-1.2-flash',
        status: 'QUEUED',
        estimatedCostUsd: isSimulated ? 0 : estimatedUsd,
        durationSec: parsed.data.durationSec,
        resolution: parsed.data.resolution,
        isSimulated,
      },
    });

    await prisma.scene.update({ where: { id: scene.id }, data: { status: 'QUEUED' } });

    res.status(202).json({ version, job });
  } catch (err) {
    next(err);
  }
});

studioRouter.get('/generations/:versionId', async (req: AuthRequest, res, next) => {
  try {
    const version = await prisma.generationVersion.findUnique({
      where: { id: String(req.params.versionId) },
      include: {
        outputAsset: true,
        job: true,
        generation: { include: { project: true } },
      },
    });
    if (!version || version.generation.project.userId !== req.auth!.userId) {
      res.status(404).json({ error: 'Generation not found.' });
      return;
    }
    res.json({ version });
  } catch (err) {
    next(err);
  }
});

// --- History, Usage & Settings ---
studioRouter.get('/history/prompts', async (req: AuthRequest, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.auth!.userId },
      select: { id: true },
    });
    const history = await prisma.promptHistory.findMany({
      where: { projectId: { in: projects.map((p) => p.id) } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ history });
  } catch (err) {
    next(err);
  }
});

studioRouter.get('/history/usage', async (req: AuthRequest, res, next) => {
  try {
    const summary = await getUsageSummary(req.auth!.userId);
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

studioRouter.get('/settings', async (req: AuthRequest, res, next) => {
  try {
    const settings = await prisma.appSetting.findUnique({ where: { userId: req.auth!.userId } });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

studioRouter.patch('/settings', async (req: AuthRequest, res, next) => {
  try {
    const schema = z.object({
      dailyBudgetUsd: z.number().min(0).max(10000).optional(),
      warningThresholdPct: z.number().int().min(10).max(100).optional(),
      mockMode: z.boolean().optional(),
      defaultAspectRatio: z.enum(['16:9', '9:16']).optional(),
      defaultResolution: z.enum(['360p', '720p', '1080p', '4K']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }
    const settings = await prisma.appSetting.upsert({
      where: { userId: req.auth!.userId },
      update: parsed.data,
      create: { userId: req.auth!.userId, ...parsed.data },
    });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});
