import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { sha256 } from '../utils/security.js';

export type StorageBucket = 'uploads' | 'references' | 'generations' | 'exports' | 'previews';

export interface StoredFile {
  storageKey: string;
  absolutePath: string;
  sizeBytes: number;
  sha256Hash: string;
}

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.mp4', '.wav', '.mp3']);

export class LocalStorageService {
  private readonly root: string;

  constructor(rootDir = env.storageRoot) {
    this.root = path.resolve(rootDir);
  }

  async ensureBuckets(): Promise<void> {
    const buckets: StorageBucket[] = ['uploads', 'references', 'generations', 'exports', 'previews'];
    await Promise.all(
      buckets.map((b) => fsp.mkdir(path.join(this.root, b), { recursive: true })),
    );
  }

  resolveSafePath(storageKey: string): string {
    const normalized = storageKey.replace(/\\/g, '/').replace(/^\/+/, '');
    const fullPath = path.resolve(this.root, normalized);
    if (!fullPath.startsWith(this.root + path.sep)) {
      throw new Error('Invalid storage key: path traversal blocked.');
    }
    return fullPath;
  }

  async saveBuffer(bucket: StorageBucket, originalName: string, buffer: Buffer): Promise<StoredFile> {
    await this.ensureBuckets();
    const ext = path.extname(originalName).toLowerCase() || '.bin';
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      throw new Error(`Unsupported file extension: ${ext}`);
    }
    const id = crypto.randomUUID();
    const storageKey = `${bucket}/${id}${ext}`;
    const absolutePath = this.resolveSafePath(storageKey);
    await fsp.writeFile(absolutePath, buffer);
    return {
      storageKey,
      absolutePath,
      sizeBytes: buffer.byteLength,
      sha256Hash: sha256(buffer),
    };
  }

  async registerExistingFile(bucket: StorageBucket, fileName: string, sourceAbsPath: string): Promise<StoredFile> {
    const data = await fsp.readFile(sourceAbsPath);
    return this.saveBuffer(bucket, fileName, data);
  }

  createReadStream(storageKey: string, opts?: { start?: number; end?: number }) {
    return fs.createReadStream(this.resolveSafePath(storageKey), opts);
  }

  async getSize(storageKey: string): Promise<number> {
    const st = await fsp.stat(this.resolveSafePath(storageKey));
    return st.size;
  }

  async deleteFile(storageKey: string): Promise<void> {
    try {
      await fsp.unlink(this.resolveSafePath(storageKey));
    } catch {
      // ignore missing file on cleanup
    }
  }
}

export const storageService = new LocalStorageService();

export function hasValidImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  }
  return true;
}
