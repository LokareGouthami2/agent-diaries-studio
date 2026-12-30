import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { type AuthedRequest, requireAuth, requireCsrf } from '../middleware/auth.js';

export const toolkitRouter = Router();
toolkitRouter.use(requireAuth, requireCsrf);

const IdeaSchema = z.object({
  title: z.string().trim().min(1).max(200),
  pillar: z.string().max(80).default('General'),
  platform: z.string().max(60).default('YouTube'),
  status: z.enum(['idea', 'researching', 'scripting', 'ready', 'filming', 'editing', 'scheduled', 'published']).default('idea'),
  sourceType: z.enum(['manual', 'template', 'local_ai']).default('manual'),
  tags: z.array(z.string()).default([]),
  notes: z.string().max(2000).default(''),
  sourceUrl: z.string().url().optional(),
  scheduledDate: z.string().max(20).optional(),
});

const DraftSchema = z.object({
  title: z.string().trim().min(1).max(160),
  platform: z.string().max(60).default('YouTube'),
  format: z.string().max(40).default('script'),
  hook: z.string().max(1000).default(''),
  body: z.string().max(10000).default(''),
  cta: z.string().max(500).default(''),
});

const PerformanceSchema = z.object({
  title: z.string().trim().min(1).max(200),
  platform: z.string().max(60),
  publishDate: z.string().max(20),
  views: z.coerce.number().int().min(0).default(0),
  likes: z.coerce.number().int().min(0).default(0),
  comments: z.coerce.number().int().min(0).default(0),
  shares: z.coerce.number().int().min(0).default(0),
  saves: z.coerce.number().int().min(0).default(0),
  watchTimeSec: z.coerce.number().int().min(0).default(0),
  notes: z.string().max(1000).default(''),
});

toolkitRouter.get('/ideas', async (req: AuthedRequest, res, next) => {
  try {
    const ideas = await prisma.contentIdea.findMany({ where: { userId: req.auth!.userId }, orderBy: { createdAt: 'desc' } });
    res.json({ ideas });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.post('/ideas', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = IdeaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid idea payload.' });
      return;
    }
    const { tags, ...rest } = parsed.data;
    const idea = await prisma.contentIdea.create({
      data: { userId: req.auth!.userId, ...rest, tagsJson: JSON.stringify(tags) },
    });
    res.status(201).json({ idea });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.patch('/ideas/:id', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.contentIdea.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Idea not found.' });
      return;
    }
    const parsed = IdeaSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid idea update.' });
      return;
    }
    const { tags, ...rest } = parsed.data;
    const idea = await prisma.contentIdea.update({
      where: { id: existing.id },
      data: { ...rest, ...(tags ? { tagsJson: JSON.stringify(tags) } : {}) },
    });
    res.json({ idea });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.delete('/ideas/:id', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.contentIdea.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Idea not found.' });
      return;
    }
    await prisma.contentIdea.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.get('/drafts', async (req: AuthedRequest, res, next) => {
  try {
    const drafts = await prisma.contentDraft.findMany({
      where: { userId: req.auth!.userId },
      include: { versions: { orderBy: { version: 'desc' } } },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ drafts });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.post('/drafts', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = DraftSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid draft payload.' });
      return;
    }
    const draft = await prisma.contentDraft.create({
      data: {
        userId: req.auth!.userId,
        ...parsed.data,
        versions: { create: { version: 1, hook: parsed.data.hook, body: parsed.data.body, cta: parsed.data.cta } },
      },
      include: { versions: true },
    });
    res.status(201).json({ draft });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.get('/brand-kit', async (req: AuthedRequest, res, next) => {
  try {
    const brandKit = await prisma.brandKit.upsert({
      where: { userId: req.auth!.userId },
      update: {},
      create: { userId: req.auth!.userId },
    });
    res.json({ brandKit });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.put('/brand-kit', async (req: AuthedRequest, res, next) => {
  try {
    const schema = z.object({
      bio: z.string().max(1000).optional(),
      voice: z.string().max(300).optional(),
      introText: z.string().max(500).optional(),
      outroText: z.string().max(500).optional(),
      ctaText: z.string().max(500).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid brand kit update.' });
      return;
    }
    const brandKit = await prisma.brandKit.upsert({
      where: { userId: req.auth!.userId },
      update: parsed.data,
      create: { userId: req.auth!.userId, ...parsed.data },
    });
    res.json({ brandKit });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.get('/performance', async (req: AuthedRequest, res, next) => {
  try {
    const entries = await prisma.performanceSnapshot.findMany({
      where: { userId: req.auth!.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ entries });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.post('/performance', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = PerformanceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid performance entry.' });
      return;
    }
    const entry = await prisma.performanceSnapshot.create({
      data: { userId: req.auth!.userId, ...parsed.data },
    });
    res.status(201).json({ entry });
  } catch (err) {
    next(err);
  }
});

toolkitRouter.get('/profile/export-data', async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.auth!.userId;
    const [projects, characters, styles, ideas, drafts, performance] = await Promise.all([
      prisma.project.findMany({ where: { userId }, include: { story: true, scenes: true } }),
      prisma.character.findMany({ where: { userId } }),
      prisma.visualStyle.findMany({ where: { userId } }),
      prisma.contentIdea.findMany({ where: { userId } }),
      prisma.contentDraft.findMany({ where: { userId }, include: { versions: true } }),
      prisma.performanceSnapshot.findMany({ where: { userId } }),
    ]);
    res.json({ exportedAt: new Date().toISOString(), projects, characters, styles, ideas, drafts, performance });
  } catch (err) {
    next(err);
  }
});
