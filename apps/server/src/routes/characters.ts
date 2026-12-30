import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { type AuthedRequest, requireAuth, requireCsrf } from '../middleware/auth.js';

export const charactersRouter = Router();
charactersRouter.use(requireAuth, requireCsrf);

const CharSchema = z.object({
  name: z.string().trim().min(1).max(80),
  role: z.string().max(40).default('Protagonist'),
  summary: z.string().max(1000).default(''),
  hairAndFace: z.string().max(500).default(''),
  wardrobe: z.string().max(500).default(''),
  keyProp: z.string().max(300).default(''),
  movementAndVoice: z.string().max(500).default(''),
  backstory: z.string().max(2000).default(''),
  locked: z.boolean().default(false),
});

charactersRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const characters = await prisma.character.findMany({
      where: { userId: req.auth!.userId },
      include: { references: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ characters });
  } catch (err) {
    next(err);
  }
});

charactersRouter.post('/', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = CharSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid character payload.' });
      return;
    }
    const count = await prisma.character.count({ where: { userId: req.auth!.userId } });
    const character = await prisma.character.create({
      data: {
        userId: req.auth!.userId,
        code: `CHR-${String(count + 1).padStart(3, '0')}`,
        ...parsed.data,
      },
    });
    res.status(201).json({ character });
  } catch (err) {
    next(err);
  }
});

charactersRouter.patch('/:id', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.character.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    const parsed = CharSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload.' });
      return;
    }
    const character = await prisma.character.update({ where: { id: existing.id }, data: parsed.data });
    res.json({ character });
  } catch (err) {
    next(err);
  }
});

charactersRouter.delete('/:id', async (req: AuthedRequest, res, next) => {
  try {
    const existing = await prisma.character.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
    if (!existing) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    await prisma.character.delete({ where: { id: existing.id } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export const stylesRouter = Router();
stylesRouter.use(requireAuth, requireCsrf);

const StyleSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.string().max(40).default('Custom'),
  description: z.string().max(1000).default(''),
  palette: z.array(z.string()).default([]),
  lighting: z.string().max(300).default(''),
  texture: z.string().max(300).default(''),
  camera: z.string().max(300).default(''),
  promptInstructions: z.string().max(1000).default(''),
});

stylesRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const styles = await prisma.visualStyle.findMany({ where: { userId: req.auth!.userId }, orderBy: { createdAt: 'desc' } });
    res.json({ styles });
  } catch (err) {
    next(err);
  }
});

stylesRouter.post('/', async (req: AuthedRequest, res, next) => {
  try {
    const parsed = StyleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid style payload.' });
      return;
    }
    const { palette, ...rest } = parsed.data;
    const style = await prisma.visualStyle.create({
      data: { userId: req.auth!.userId, ...rest, paletteJson: JSON.stringify(palette) },
    });
    res.status(201).json({ style });
  } catch (err) {
    next(err);
  }
});
