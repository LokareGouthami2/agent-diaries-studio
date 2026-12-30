import path from 'node:path';
import { prisma } from '../lib/prisma.js';
import { sha256 } from '../lib/security.js';
import { concatVideosWithFfmpeg, generateMockSampleMp4 } from '../services/ffmpeg.js';
import { createStorageKey, resolveStoragePath } from '../services/storage.js';
import fs from 'node:fs/promises';

export async function processGenerationJob(jobId: string): Promise<void> {
  const job = await prisma.generationJob.findUnique({
    where: { id: jobId },
    include: { version: { include: { generation: { include: { project: true, scene: true } } } } },
  });
  if (!job || job.status === 'completed' || job.status === 'cancelled') return;

  const startedAt = Date.now();
  await prisma.generationJob.update({
    where: { id: job.id },
    data: { status: 'processing', attempts: { increment: 1 } },
  });
  await prisma.generationVersion.update({
    where: { id: job.versionId },
    data: { status: 'processing' },
  });

  try {
    if (job.providerId === 'gemini-omni-paid') {
      throw new Error('Paid video providers are disabled by free-first policy.');
    }

    const storageKey = createStorageKey('generations', '.mp4');
    const outputPath = resolveStoragePath(storageKey);
    const ratio = (job.version.generation.project.aspectRatio === '9:16' ? '9:16' : '16:9') as '16:9' | '9:16';
    const sizeBytes = await generateMockSampleMp4(outputPath, Math.min(job.version.durationSec, 5), ratio);
    const buf = await fs.readFile(outputPath);

    const asset = await prisma.asset.create({
      data: {
        userId: job.userId,
        name: `sample_${job.version.generation.scene?.number ?? 1}_v${job.version.version}.mp4`,
        mimeType: 'video/mp4',
        sizeBytes,
        sha256Hash: sha256(buf),
        storageKey,
        mediaOrigin: 'MOCK_SAMPLE',
        tagsJson: JSON.stringify(['mock-sample']),
      },
    });

    await prisma.generationVersion.update({
      where: { id: job.versionId },
      data: { status: 'completed', outputAssetId: asset.id },
    });
    await prisma.generationJob.update({
      where: { id: job.id },
      data: { status: 'completed', errorInfo: null },
    });
    if (job.version.generation.sceneId) {
      await prisma.scene.update({
        where: { id: job.version.generation.sceneId },
        data: { status: 'completed', mediaOrigin: 'MOCK_SAMPLE' },
      });
    }
    await prisma.promptHistory.create({
      data: {
        userId: job.userId,
        projectName: job.version.generation.project.title,
        sceneTitle: job.version.generation.scene?.title ?? 'Untitled Scene',
        providerId: job.providerId,
        mediaOrigin: 'MOCK_SAMPLE',
        prompt: job.version.originalPrompt,
        status: 'completed',
        durationSec: job.version.durationSec,
      },
    });
    await prisma.resourceUsageLog.create({
      data: {
        userId: job.userId,
        providerTier: 'mock',
        action: 'generation',
        cpuTimeMs: Date.now() - startedAt,
        storageDeltaBytes: sizeBytes,
        status: 'completed',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Generation failed.';
    await prisma.generationVersion.update({
      where: { id: job.versionId },
      data: { status: 'failed', errorInfo: message },
    });
    await prisma.generationJob.update({
      where: { id: job.id },
      data: { status: 'failed', errorInfo: message },
    });
    if (job.version.generation.sceneId) {
      await prisma.scene.update({
        where: { id: job.version.generation.sceneId },
        data: { status: 'failed' },
      });
    }
    await prisma.resourceUsageLog.create({
      data: {
        userId: job.userId,
        providerTier: 'mock',
        action: 'generation',
        cpuTimeMs: Date.now() - startedAt,
        storageDeltaBytes: 0,
        status: 'failed',
      },
    });
  }
}

export async function processExportJob(exportJobId: string): Promise<void> {
  const job = await prisma.exportJob.findUnique({
    where: { id: exportJobId },
    include: { project: true },
  });
  if (!job || job.status === 'completed') return;

  await prisma.exportJob.update({ where: { id: job.id }, data: { status: 'processing' } });
  const startedAt = Date.now();

  try {
    const assets = await prisma.asset.findMany({
      where: {
        userId: job.userId,
        mimeType: 'video/mp4',
        mediaOrigin: { in: ['MOCK_SAMPLE', 'IMPORTED', 'GENERATED_LOCAL'] },
      },
      orderBy: { createdAt: 'asc' },
      take: 10,
    });

    const storageKey = createStorageKey('exports', '.mp4');
    const outputPath = resolveStoragePath(storageKey);
    const res = job.resolution === '1080p' ? '1080p' : '720p';

    let sizeBytes: number;
    if (assets.length > 0) {
      const inputs = assets.map((a) => resolveStoragePath(a.storageKey));
      sizeBytes = await concatVideosWithFfmpeg(inputs, outputPath, res);
    } else {
      sizeBytes = await generateMockSampleMp4(outputPath, 3, job.project.aspectRatio === '9:16' ? '9:16' : '16:9');
    }

    const buf = await fs.readFile(outputPath);
    const asset = await prisma.asset.create({
      data: {
        userId: job.userId,
        name: `${job.project.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${res}.mp4`,
        mimeType: 'video/mp4',
        sizeBytes,
        sha256Hash: sha256(buf),
        storageKey,
        mediaOrigin: 'EDITED_EXPORT',
        tagsJson: JSON.stringify(['export', res]),
      },
    });

    await prisma.exportJob.update({
      where: { id: job.id },
      data: { status: 'completed', outputAssetId: asset.id },
    });
    await prisma.resourceUsageLog.create({
      data: {
        userId: job.userId,
        providerTier: 'local',
        action: 'ffmpeg_export',
        cpuTimeMs: Date.now() - startedAt,
        storageDeltaBytes: sizeBytes,
        status: 'completed',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Export failed.';
    await prisma.exportJob.update({
      where: { id: job.id },
      data: { status: 'failed', errorInfo: message },
    });
  }
}

export async function recoverStaleJobs(): Promise<void> {
  await prisma.generationJob.updateMany({
    where: { status: 'processing' },
    data: { status: 'failed', errorInfo: 'Interrupted by server restart. Please retry.' },
  });
  await prisma.exportJob.updateMany({
    where: { status: 'processing' },
    data: { status: 'failed', errorInfo: 'Interrupted by server restart. Please retry.' },
  });
  void path;
}
