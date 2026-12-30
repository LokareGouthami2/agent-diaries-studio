import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { requireAuth, SESSION_COOKIE_NAME, type AuthRequest } from '../middleware/auth.js';
import { generateToken, hashPassword, sha256, verifyPassword } from '../utils/security.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again later.' },
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
});

async function createSessionCookie(res: Parameters<Parameters<typeof authRouter.post>[1]>[1], userId: string) {
  const rawToken = generateToken(32);
  const csrfToken = generateToken(24);
  const expiresAt = new Date(Date.now() + env.sessionTtlMs);

  await prisma.session.create({
    data: {
      tokenHash: sha256(rawToken),
      userId,
      csrfToken,
      expiresAt,
    },
  });

  res.cookie(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    expires: expiresAt,
    path: '/',
  });

  return csrfToken;
}

authRouter.post('/register', authLimiter, async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid registration details.', issues: parsed.error.issues });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        role: 'owner',
        settings: {
          create: {
            dailyBudgetUsd: env.dailyLimitUsd,
            mockMode: true,
          },
        },
        visualStyles: {
          create: [
            {
              name: 'Cinematic Realism',
              category: 'Live Action',
              description: 'Naturalistic twilight lighting, anamorphic depth, and subtle 35mm grain.',
              colorPaletteJson: JSON.stringify(['#100D16', '#2D403C', '#8C6E4A', '#C8B6FF']),
              lighting: 'Volumetric overcast twilight with practical warm accents',
              camera: '35mm anamorphic prime, slow controlled dolly moves',
              promptInstructions: 'Photorealistic cinematography, subtle 35mm grain, natural skin texture.',
            },
          ],
        },
      },
      select: { id: true, name: true, email: true, role: true },
    });

    const csrfToken = await createSessionCookie(res, user.id);
    res.status(201).json({ user, csrfToken });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please provide a valid email and password.' });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      res.status(401).json({ error: 'Incorrect email or password.' });
      return;
    }

    const csrfToken = await createSessionCookie(res, user.id);
    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({
    user: {
      id: req.auth!.userId,
      name: req.auth!.name,
      email: req.auth!.email,
    },
    csrfToken: req.auth!.csrfToken,
  });
});

authRouter.post('/logout', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    await prisma.session.deleteMany({ where: { id: req.auth!.sessionId } });
    res.clearCookie(SESSION_COOKIE_NAME);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
