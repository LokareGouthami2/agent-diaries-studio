import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { authRouter } from './routes/auth.routes.js';
import { studioRouter } from './routes/studio.routes.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/v1/health', (_req, res) => {
    res.json({
      status: 'ok',
      mockMode: env.mockMode,
      providerModel: 'gemini-omni-1.2-flash',
    });
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1', studioRouter);

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal server error';
    const status = message.includes('spending limit') ? 402 : 500;
    if (status === 500) {
      console.error('[server error]', message);
    }
    res.status(status).json({ error: message });
  });

  return app;
}
