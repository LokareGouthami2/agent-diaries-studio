import { prisma } from '../config/prisma.js';
import { mockVideoProvider } from '../providers/video.provider.js';
import { confirmBudget, releaseBudget } from '../services/spending.service.js';

let isProcessing = false;
let timer: NodeJS.Timeout | null = null;

/**
 * Crash recovery: reset any jobs left in PROCESSING when the server restarts.
 */
export async function recoverStuckJobs(): Promise<void> {
  const stuck = await prisma.generationJob.findMany({
    where: { status: 'PROCESSING' },
    include: { version: true },
  });

  for (const job of stuck) {
    await prisma.generationJob.update({
      where: { id: job.id },
      data: {
        status: 'FAILED',
        errorMessage: 'Server restarted while job was processing. Reservation released.',
        completedAt: new Date(),
      },
    });
    await prisma.generationVersion.update({
      where: { id: job.versionId },
      data: { status: 'FAILED', errorMessage: 'Interrupted by server restart.' },
    });
    await releaseBudget(job.versionId);
  }
}

export async function processNextJob(): Promise<boolean> {
  if (isProcessing) return false;
  isProcessing = true;

  try {
    const job = await prisma.generationJob.findFirst({
      where: { status: { in: ['PENDING', 'QUEUED'] } },
      orderBy: { createdAt: 'asc' },
      include: {
        version: {
          include: {
            generation: {
              include: {
                project: true,
                scene: true,
              },
            },
          },
        },
      },
    });

    if (!job) return false;

    const { version } = job;
    const { project, scene } = version.generation;

    await prisma.generationJob.update({
      where: { id: job.id },
      data: { status: 'PROCESSING', startedAt: new Date(), heartbeatAt: new Date(), attempts: { increment: 1 } },
    });
    await prisma.generationVersion.update({
      where: { id: version.id },
      data: { status: 'PROCESSING' },
    });
    await prisma.scene.update({
      where: { id: scene.id },
      data: { status: 'PROCESSING' },
    });
    await prisma.promptHistory.updateMany({
      where: { versionId: version.id },
      data: { status: 'PROCESSING' },
    });

    try {
      const simulateFailure = version.originalPrompt.toLowerCase().includes('[simulate_fail]');
      const result = await mockVideoProvider.generateAndRetrieve({
        prompt: version.finalProviderPrompt,
        aspectRatio: version.aspectRatio as '16:9' | '9:16',
        resolution: version.resolution as '360p' | '720p' | '1080p' | '4K',
        durationSec: version.durationSec,
        simulateFailure,
      });

      const asset = await prisma.asset.create({
        data: {
          userId: project.userId,
          name: `scene-${String(scene.sceneNumber).padStart(2, '0')}-v${version.versionNumber}.mp4`,
          kind: 'video-clip',
          folder: `Generations/${project.title}`,
          mimeType: 'video/mp4',
          sizeBytes: result.storedFile.sizeBytes,
          storageKey: result.storedFile.storageKey,
          sha256Hash: result.storedFile.sha256Hash,
          tagsJson: JSON.stringify([version.resolution, version.aspectRatio, 'mock']),
        },
      });

      await confirmBudget(version.id, result.actualCostUsd);

      await prisma.generationVersion.update({
        where: { id: version.id },
        data: {
          status: 'COMPLETED',
          providerJobId: result.providerJobId,
          outputAssetId: asset.id,
          actualCostUsd: result.actualCostUsd,
        },
      });
      await prisma.scene.update({
        where: { id: scene.id },
        data: { status: 'COMPLETED', activeVersionId: version.id },
      });
      await prisma.promptHistory.updateMany({
        where: { versionId: version.id },
        data: { status: 'COMPLETED', actualCostUsd: result.actualCostUsd },
      });
      await prisma.generationJob.update({
        where: { id: job.id },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Generation failed.';
      await releaseBudget(version.id);
      await prisma.generationVersion.update({
        where: { id: version.id },
        data: { status: 'FAILED', errorMessage: message },
      });
      await prisma.scene.update({
        where: { id: scene.id },
        data: { status: 'FAILED' },
      });
      await prisma.promptHistory.updateMany({
        where: { versionId: version.id },
        data: { status: 'FAILED', errorMessage: message, actualCostUsd: 0 },
      });
      await prisma.generationJob.update({
        where: { id: job.id },
        data: { status: 'FAILED', errorMessage: message, completedAt: new Date() },
      });
    }

    return true;
  } finally {
    isProcessing = false;
  }
}

export function startJobWorker(intervalMs = 800): void {
  if (timer) return;
  timer = setInterval(() => {
    void processNextJob();
  }, intervalMs);
}

export function stopJobWorker(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
