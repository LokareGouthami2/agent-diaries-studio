import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env.js';

const ALLOWED_MIME_EXT: Record<string, string[]> = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'video/mp4': ['.mp4'],
  'video/webm': ['.webm'],
  'audio/mpeg': ['.mp3'],
  'audio/wav': ['.wav'],
  'audio/ogg': ['.ogg'],
};

export function isAllowedUpload(mimeType: string, originalName: string): boolean {
  const exts = ALLOWED_MIME_EXT[mimeType];
  if (!exts) return false;
  const ext = path.extname(originalName).toLowerCase();
  return exts.includes(ext);
}

export async function ensureStorageDir(subdir: string): Promise<string> {
  const full = path.resolve(env.STORAGE_ROOT, subdir);
  if (!full.startsWith(path.resolve(env.STORAGE_ROOT))) {
    throw new Error('Invalid storage path.');
  }
  await fs.mkdir(full, { recursive: true });
  return full;
}

export function createStorageKey(subdir: string, ext: string): string {
  const safeExt = ext.toLowerCase().replace(/[^a-z0-9.]/g, '');
  const id = crypto.randomUUID();
  return path.posix.join(subdir, `${id}${safeExt}`);
}

export function resolveStoragePath(storageKey: string): string {
  const root = path.resolve(env.STORAGE_ROOT);
  const full = path.resolve(root, storageKey);
  if (!full.startsWith(root + path.sep)) {
    throw new Error('Path traversal rejected.');
  }
  return full;
}

export async function writeManagedFile(storageKey: string, data: Buffer): Promise<string> {
  const full = resolveStoragePath(storageKey);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, data);
  return full;
}

export async function deleteManagedFile(storageKey: string): Promise<void> {
  try {
    const full = resolveStoragePath(storageKey);
    await fs.unlink(full);
  } catch {
    // Already removed or absent.
  }
}

export async function getDirectorySizeBytes(dir = env.STORAGE_ROOT): Promise<number> {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    let total = 0;
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        total += await getDirectorySizeBytes(full);
      } else {
        const stat = await fs.stat(full);
        total += stat.size;
      }
    }
    return total;
  } catch {
    return 0;
  }
}
