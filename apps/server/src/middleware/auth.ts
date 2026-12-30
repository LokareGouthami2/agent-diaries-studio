import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { sha256 } from '../lib/security.js';

export const SESSION_COOKIE_NAME = 'ads_session';

export interface AuthedRequest extends Request {
  auth?: {
    userId: string;
    sessionId: string;
    csrfToken: string;
  };
}

export async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (!rawToken || typeof rawToken !== 'string') {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const tokenHash = sha256(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, csrfToken: true, expiresAt: true },
    });

    if (!session || session.expiresAt.getTime() <= Date.now()) {
      res.clearCookie(SESSION_COOKIE_NAME);
      res.status(401).json({ error: 'Session expired. Please log in again.' });
      return;
    }

    req.auth = {
      userId: session.userId,
      sessionId: session.id,
      csrfToken: session.csrfToken,
    };
    next();
  } catch (err) {
    next(err);
  }
}

export function requireCsrf(req: AuthedRequest, res: Response, next: NextFunction) {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method)) {
    next();
    return;
  }
  const headerToken = req.headers['x-csrf-token'];
  if (!req.auth || !headerToken || headerToken !== req.auth.csrfToken) {
    res.status(403).json({ error: 'Invalid or missing CSRF token.' });
    return;
  }
  next();
}

const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const current = buckets.get(key);
    if (!current || current.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (current.count >= maxRequests) {
      res.status(429).json({ error: 'Too many attempts. Please wait and try again.' });
      return;
    }
    current.count += 1;
    next();
  };
}
