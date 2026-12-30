import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import {
  generateOpaqueToken,
  hashPassword,
  normalizeEmail,
  sha256,
  verifyPassword,
} from '../lib/security.js';
import {
  type AuthedRequest,
  rateLimit,
  requireAuth,
  requireCsrf,
  SESSION_COOKIE_NAME,
} from '../middleware/auth.js';
import { deleteManagedFile } from '../services/storage.js';

export const authRouter = Router();

const RegisterSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  email: z.string().email().max(180),
  password: z.string().min(8).max(128),
  acceptedTerms: z.boolean().refine((v) => v === true, 'You must accept the Terms and Privacy Policy.'),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const ForgotSchema = z.object({ email: z.string().email() });
const ResetSchema = z.object({ token: z.string().min(16), password: z.string().min(8).max(128) });
const ChangePwSchema = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8).max(128) });

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function setSessionCookie(res: Parameters<Parameters<typeof authRouter.post>[1]>[1], token: string) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.COOKIE_SECURE,
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

authRouter.post('/register', rateLimit(20, 15 * 60_000), async (req, res, next) => {
  try {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid registration data.' });
      return;
    }
    const email = normalizeEmail(parsed.data.email);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: 'Unable to create account with that email address.' });
      return;
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        email,
        displayName: parsed.data.displayName,
        passwordHash,
        creatorProfile: { create: {} },
        brandKit: { create: {} },
      },
      select: { id: true, email: true, displayName: true, createdAt: true },
    });

    const rawToken = generateOpaqueToken();
    const csrfToken = generateOpaqueToken(16);
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: sha256(rawToken),
        csrfToken,
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      },
    });

    setSessionCookie(res, rawToken);
    res.status(201).json({ user, csrfToken });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', rateLimit(20, 15 * 60_000), async (req, res, next) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const email = normalizeEmail(parsed.data.email);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const rawToken = generateOpaqueToken();
    const csrfToken = generateOpaqueToken(16);
    await prisma.session.create({
      data: {
        userId: user.id,
        tokenHash: sha256(rawToken),
        csrfToken,
        expiresAt: new Date(Date.now() + SESSION_TTL_MS),
      },
    });

    setSessionCookie(res, rawToken);
    res.json({
      user: { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt },
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    if (req.auth) {
      await prisma.session.deleteMany({ where: { id: req.auth.sessionId } });
    }
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.auth!.userId },
      select: { id: true, email: true, displayName: true, createdAt: true, creatorProfile: true },
    });
    if (!user) {
      res.status(401).json({ error: 'Account not found.' });
      return;
    }
    res.json({ user, csrfToken: req.auth!.csrfToken });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/csrf', requireAuth, (req: AuthedRequest, res) => {
  res.json({ csrfToken: req.auth!.csrfToken });
});

authRouter.post('/forgot-password', rateLimit(10, 15 * 60_000), async (req, res, next) => {
  try {
    const parsed = ForgotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    const email = normalizeEmail(parsed.data.email);
    const user = await prisma.user.findUnique({ where: { email } });
    let devResetToken: string | undefined;

    if (user) {
      const token = generateOpaqueToken(24);
      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: sha256(token),
          expiresAt: new Date(Date.now() + 1000 * 60 * 30),
        },
      });
      if (env.NODE_ENV !== 'production') {
        devResetToken = token;
        console.info(`[auth] Password reset link (dev/self-host): ${env.WEB_ORIGIN}/reset-password?token=${token}`);
      }
    }

    res.json({
      message: 'If an account exists for that email, recovery instructions have been prepared.',
      ...(env.NODE_ENV === 'test' && devResetToken ? { testResetToken: devResetToken } : {}),
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/reset-password', rateLimit(10, 15 * 60_000), async (req, res, next) => {
  try {
    const parsed = ResetSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid reset token and 8+ character password are required.' });
      return;
    }
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash: sha256(parsed.data.token) },
    });
    if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) {
      res.status(400).json({ error: 'Reset token is invalid or expired.' });
      return;
    }

    const passwordHash = await hashPassword(parsed.data.password);
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
      prisma.session.deleteMany({ where: { userId: record.userId } }),
    ]);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/change-password', requireAuth, requireCsrf, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = ChangePwSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid password input.' });
      return;
    }
    const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } });
    if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    const passwordHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

authRouter.delete('/account', requireAuth, requireCsrf, async (req: AuthedRequest, res, next) => {
  try {
    const userId = req.auth!.userId;
    const assets = await prisma.asset.findMany({ where: { userId }, select: { storageKey: true } });
    await prisma.user.delete({ where: { id: userId } });
    await Promise.all(assets.map((a) => deleteManagedFile(a.storageKey)));
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});
