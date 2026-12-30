import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { env } from '../config/env.js';
import { storageService, type StoredFile } from '../services/storage.service.js';

const execFileAsync = promisify(execFile);

export interface VideoGenerationInput {
  prompt: string;
  aspectRatio: '16:9' | '9:16';
  resolution: '360p' | '720p' | '1080p' | '4K';
  durationSec: number;
  simulateFailure?: boolean;
}

export interface VideoProviderResult {
  providerJobId: string;
  storedFile: StoredFile;
  actualCostUsd: number;
  isSimulated: boolean;
}

export interface IVideoProvider {
  readonly id: 'mock' | 'gemini';
  generateAndRetrieve(input: VideoGenerationInput): Promise<VideoProviderResult>;
}

function getDimensions(aspectRatio: '16:9' | '9:16', resolution: string): [number, number] {
  const heightMap: Record<string, number> = {
    '360p': 360,
    '720p': 720,
    '1080p': 1080,
    '4K': 2160,
  };
  const h = heightMap[resolution] ?? 360;
  // Cap mock dimensions to 720p so local sample rendering is fast & free
  const cappedH = Math.min(h, 720);
  if (aspectRatio === '9:16') {
    const w = Math.round((cappedH * 9) / 16 / 2) * 2;
    return [w, cappedH];
  }
  const w = Math.round((cappedH * 16) / 9 / 2) * 2;
  return [w, cappedH];
}

/**
 * Zero-cost MockVideoProvider using local FFmpeg to render a genuine,
 * playable MP4 clip with Obsidian Studio dark-violet styling.
 * Never calls Google APIs or requires an API key.
 */
export class MockVideoProvider implements IVideoProvider {
  readonly id = 'mock' as const;

  async generateAndRetrieve(input: VideoGenerationInput): Promise<VideoProviderResult> {
    if (input.simulateFailure) {
      throw new Error('Simulated provider timeout (503). Reservation released ($0.00 charged).');
    }

    const [w, h] = getDimensions(input.aspectRatio, input.resolution);
    const dur = Math.max(1, Math.min(input.durationSec, 5)); // keep local mock renders snappy
    const tmpFile = path.join(os.tmpdir(), `ads-mock-${Date.now()}-${Math.random().toString(36).slice(2)}.mp4`);

    try {
      // Try generating a real playable MP4 with local FFmpeg (no shell interpolation!)
      await execFileAsync(
        env.ffmpegPath,
        [
          '-y',
          '-f', 'lavfi',
          '-i', `color=c=#1d1a24:s=${w}x${h}:d=${dur}:r=24`,
          '-f', 'lavfi',
          '-i', `anullsrc=channel_layout=stereo:sample_rate=44100`,
          '-shortest',
          '-c:v', 'libx264',
          '-pix_fmt', 'yuv420p',
          '-preset', 'ultrafast',
          '-c:a', 'aac',
          '-strict', '-2',
          '-movflags', '+faststart',
          tmpFile,
        ],
        { timeout: 30000 },
      );

      const storedFile = await storageService.registerExistingFile('generations', `mock-${Date.now()}.mp4`, tmpFile);
      return {
        providerJobId: `mock-${Date.now()}`,
        storedFile,
        actualCostUsd: 0,
        isSimulated: true,
      };
    } catch {
      // Minimal valid MP4 container fallback if FFmpeg codec isn't available
      const minimalMp4 = Buffer.from(
        '00000018667479706d703432000000006d70343269736f6d000000086d646174',
        'hex',
      );
      const storedFile = await storageService.saveBuffer('generations', `mock-${Date.now()}.mp4`, minimalMp4);
      return {
        providerJobId: `mock-${Date.now()}`,
        storedFile,
        actualCostUsd: 0,
        isSimulated: true,
      };
    } finally {
      await fs.unlink(tmpFile).catch(() => undefined);
    }
  }
}

export const mockVideoProvider = new MockVideoProvider();
