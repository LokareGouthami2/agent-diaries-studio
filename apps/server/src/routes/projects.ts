import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { type AuthedRequest, requireAuth, requireCsrf } from '../middleware/auth.js';

export const projectsRouter = Router();
projectsRouter.use(requireAuth, requireCsrf);

const ProjectCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  type: z.string().trim().min(1).max(60).default('Short Film'),
  aspectRatio: z.enum(['16:9', '9:16']).default('16:9'),
});

const ProjectPatchSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  type: z.string().trim().min(1).max(60).optional(),
  aspectRatio: z.enum(['16:9', '9:16']).optional(),
  status: z.enum(['Story Draft', 'In Production', 'Exported', 'Archived']).optional(),
});

const StorySchema = z.object({
  idea: z.string().max(4000).default(''),
  genre: z.string().max(80).default('Drama'),
  tone: z.string().max(80).default('Atmospheric'),
  actOne: z.string().max(2000).default(''),
  actTwo: z.string().max(2000).default(''),
  actThree: z.string().max(2000).default(''),
  targetScenes: z.coerce.number().int().min(1).max(40).default(8),
});

const SceneSchema = z.object({
  title: z.string().trim().min(1).max(120),
  summary: z.string().max(2000).default(''),
  prompt: z.string().max(3000).default(''),
  durationSec: z.coerce.number().int().min(1).max(60).default(10),
  aspectRatio: z.enum(['16:9', '9:16']).default('16:9'),
  cameraAngle: z.string().max(80).default('Medium wide'),
  cameraMovement: z.string().max(80).default('Slow dolly'),
  lighting: z.string().max(160).default('Natural'),
  environment: z.string().max(160).default(''),
  dialogue: z.string().max(1000).optional(),
  narration: z.string().max(1000).optional(),
  characterIds: z.array(z.string()).default([]),
});

projectsRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const projects = await prisma.project.findMany({
      where: {
        userId: req.auth!.userId,
        ...(q ? { title: { contains: q } } : {}),
      },
      include: { _count: { select: { scenes: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = ProjectCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid project payload.' });
      return;
    }
    const project = await prisma.project.create({
      data: {
        userId: req.auth!.userId,
        ...parsed.data,
        story: { create: {} },
        timeline: { create: {} },
      },
    });
    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
});

projectsRouter.get('/:id', async (req: AuthedRequest, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: String(req.params.id), userId: req.auth!.userId },
      include: { story: true, scenes: { orderBy: { number: 'asc' } }, timeline: true },
    });
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project });
  } catch (err) {
    next(err);
  }
});

projectsRouter.patch('/:id', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = ProjectPatchSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload.' });
      return;
    }
    const existing = await prisma.project.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const project = await prisma.project.update({ where: { id: existing.id }, data: parsed.data });
    res.json({ project });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/:id/duplicate', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.project.findFirst({
      where: { id: String(req.params.id), userId: req.auth!.userId },
      include: { story: true, scenes: true },
    });
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const copy = await prisma.project.create({
      data: {
        userId: req.auth!.userId,
        title: `${existing.title} (Copy)`,
        type: existing.type,
        aspectRatio: existing.aspectRatio,
        status: 'Story Draft',
        thumbnail: existing.thumbnail,
        story: existing.story
          ? {
              create: {
                idea: existing.story.idea,
                genre: existing.story.genre,
                tone: existing.story.tone,
                actOne: existing.story.actOne,
                actTwo: existing.story.actTwo,
                actThree: existing.story.actThree,
                targetScenes: existing.story.targetScenes,
              },
            }
          : { create: {} },
        scenes: {
          create: existing.scenes.map((s) => ({
            number: s.number,
            title: s.title,
            summary: s.summary,
            prompt: s.prompt,
            durationSec: s.durationSec,
            aspectRatio: s.aspectRatio,
            cameraAngle: s.cameraAngle,
            cameraMovement: s.cameraMovement,
            lighting: s.lighting,
            environment: s.environment,
            dialogue: s.dialogue,
            narration: s.narration,
            characterIdsJson: s.characterIdsJson,
          })),
        },
      },
    });
    res.status(201).json({ project: copy });
  } catch (err) {
    next(err);
  }
});

projectsRouter.delete('/:id', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.project.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    await prisma.project.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

projectsRouter.put('/:id/story', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.project.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const parsed = StorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid story payload.' });
      return;
    }
    const story = await prisma.story.upsert({
      where: { projectId: existing.id },
      update: parsed.data,
      create: { projectId: existing.id, ...parsed.data },
    });
    res.json({ story });
  } catch (err) {
    next(err);
  }
});

projectsRouter.get('/:id/scenes', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.project.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const scenes = await prisma.scene.findMany({ where: { projectId: existing.id }, orderBy: { number: 'asc' } });
    res.json({ scenes });
  } catch (err) {
    next(err);
  }
});

projectsRouter.post('/:id/scenes', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.project.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const parsed = SceneSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid scene payload.' });
      return;
    }
    const count = await prisma.scene.count({ where: { projectId: existing.id } });
    const prev = await prisma.scene.findFirst({
      where: { projectId: existing.id },
      orderBy: { number: 'desc' },
    });

    const warnings: string[] = [];
    if (prev && prev.lighting.toLowerCase() !== parsed.data.lighting.toLowerCase()) {
      warnings.push(`Lighting changes from "${prev.lighting}" (Scene ${prev.number}) to "${parsed.data.lighting}".`);
    }

    const { characterIds, ...rest } = parsed.data;
    const scene = await prisma.scene.create({
      data: {
        projectId: existing.id,
        number: count + 1,
        ...rest,
        characterIdsJson: JSON.stringify(characterIds),
        continuityWarnings: JSON.stringify(warnings),
      },
    });
    res.status(201).json({ scene });
  } catch (err) {
    next(err);
  }
});
