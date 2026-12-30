import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  sessionSecret: process.env.SESSION_SECRET || 'dev-only-change-in-production-session-secret-32chars',
  mockMode: (process.env.MOCK_MODE ?? 'true').toLowerCase() !== 'false',
  storageRoot: path.resolve(process.cwd(), process.env.STORAGE_LOCAL_ROOT || '../../storage'),
  ffmpegPath: process.env.FFMPEG_PATH || 'ffmpeg',
  ffprobePath: process.env.FFPROBE_PATH || 'ffprobe',
  dailyLimitUsd: Number(process.env.DAILY_SPENDING_LIMIT_USD || 25),
  sessionTtlMs: 7 * 24 * 60 * 60 * 1000,
  ratesUsdPerSec: {
    '360p': Number(process.env.GEMINI_RATE_360P_PER_SEC || 0.0232),
    '720p': Number(process.env.GEMINI_RATE_720P_PER_SEC || 0.07),
    '1080p': Number(process.env.GEMINI_RATE_1080P_PER_SEC || 0.1043),
    '4K': Number(process.env.GEMINI_RATE_4K_PER_SEC || 0.2085),
  } as Record<string, number>,
};
