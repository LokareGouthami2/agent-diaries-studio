import 'dotenv/config';
import path from 'node:path';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  WEB_ORIGIN: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().default('file:./dev.db'),
  STORAGE_ROOT: z.string().default(path.resolve(process.cwd(), '../../storage')),
  SESSION_SECRET: z.string().min(12).default('dev-local-only-secret-change-in-production'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  MOCK_MODE: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
  DISABLE_PAID_PROVIDERS: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
  FFMPEG_BIN: z.string().default('ffmpeg'),
  FFPROBE_BIN: z.string().default('ffprobe'),
  OLLAMA_BASE_URL: z.string().optional(),
  OLLAMA_MODEL: z.string().default('qwen2.5:7b'),
});

export const env = EnvSchema.parse(process.env);

// Free-First Policy Guard: paid providers remain disabled by default.
if (!env.DISABLE_PAID_PROVIDERS) {
  console.warn('[policy] DISABLE_PAID_PROVIDERS=false detected; paid providers are still excluded from default routes.');
}
