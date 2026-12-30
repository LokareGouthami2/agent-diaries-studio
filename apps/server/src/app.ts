import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { authRouter } from './routes/auth.js';
import { charactersRouter, stylesRouter } from './routes/characters.js';
import { mediaRouter } from './routes/media.js';
import { projectsRouter } from './routes/projects.js';
import { toolkitRouter } from './routes/toolkit.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));
  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/projects', projectsRouter);
  app.use('/api/v1/characters', charactersRouter);
  app.use('/api/v1/styles', stylesRouter);
  app.use('/api/v1/toolkit', toolkitRouter);
  app.use('/api/v1', mediaRouter);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    if (env.NODE_ENV !== 'test') {
      console.error('[server error]', message);
    }
    res.status(500).json({ error: env.NODE_ENV === 'production' ? 'Internal server error.' : message });
  });

  return app;
}
