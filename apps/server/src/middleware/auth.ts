import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';
import { sha256 } from '../utils/security.js';

export const SESSION_COOKIE_NAME = 'ads_session';

export interface AuthRequest extends Request {
  auth?: {
    userId: string;
    email: string;
    name: string;
    sessionId: string;
    csrfToken: string;
  };
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
    if (!rawToken || typeof rawToken !== 'string') {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const session = await prisma.session.findUnique({
      where: { tokenHash: sha256(rawToken) },
      include: { user: true },
    });

    if (!session || session.expiresAt.getTime() < Date.now()) {
      res.clearCookie(SESSION_COOKIE_NAME);
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }

    // CSRF validation on state-changing requests
    const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase());
    if (isMutation) {
      const sentCsrf = req.header('x-csrf-token');
      if (!sentCsrf || sentCsrf !== session.csrfToken) {
        res.status(403).json({ error: 'Invalid or missing CSRF token.' });
        return;
      }
    }

    req.auth = {
      userId: session.userId,
      email: session.user.email,
      name: session.user.name,
      sessionId: session.id,
      csrfToken: session.csrfToken,
    };
    next();
  } catch (err) {
    next(err);
  }
}
