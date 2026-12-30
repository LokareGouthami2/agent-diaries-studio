import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const execFileAsync = promisify(execFile);

export async function checkBinaryAvailable(bin: string, flag = '-version'): Promise<boolean> {
  try {
    await execFileAsync(bin, [flag], { timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates an original, tiny, valid MP4 sample clip using local FFmpeg (no external API).
 * Uses execFile with argument array to prevent shell injection.
 */
export async function generateMockSampleMp4(
  outputPath: string,
  durationSec = 3,
  aspectRatio: '16:9' | '9:16' = '16:9',
): Promise<number> {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  const safeDur = Math.max(1, Math.min(15, Math.round(durationSec)));
  const size = aspectRatio === '9:16' ? '360x640' : '640x360';

  const args = [
    '-y',
    '-f', 'lavfi',
    '-i', `color=c=#1d1a24:s=${size}:d=${safeDur}:r=24`,
    '-f', 'lavfi',
    '-i', `anullsrc=channel_layout=stereo:sample_rate=44100`,
    '-t', String(safeDur),
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-shortest',
    '-movflags', '+faststart',
    outputPath,
  ];

  await execFileAsync(env.FFMPEG_BIN, args, { timeout: 30_000 });
  const stat = await fs.stat(outputPath);
  return stat.size;
}

/**
 * Concatenates one or more MP4 files into a single MP4 output safely via FFmpeg concat demuxer.
 */
export async function concatVideosWithFfmpeg(
  inputPaths: string[],
  outputPath: string,
  resolution: '720p' | '1080p' = '720p',
): Promise<number> {
  if (inputPaths.length === 0) {
    throw new Error('No input clips available for export.');
  }
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  const listPath = `${outputPath}.concat.txt`;
  const listContent = inputPaths
    .map((p) => `file '${p.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`)
    .join('\n');

  await fs.writeFile(listPath, listContent, 'utf8');
  const scale = resolution === '1080p' ? '1920:1080' : '1280:720';
  try {
    await execFileAsync(
      env.FFMPEG_BIN,
      [
        '-y',
        '-f', 'concat',
        '-safe', '0',
        '-i', listPath,
        '-vf', `scale=${scale}:force_original_aspect_ratio=decrease,pad=${scale}:(ow-iw)/2:(oh-ih)/2`,
        '-c:v', 'libx264',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-movflags', '+faststart',
        outputPath,
      ],
      { timeout: 120_000 },
    );
    const stat = await fs.stat(outputPath);
    return stat.size;
  } finally {
    await fs.unlink(listPath).catch(() => undefined);
  }
}
