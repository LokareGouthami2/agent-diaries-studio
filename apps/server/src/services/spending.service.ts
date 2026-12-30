import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

export function estimateVideoCostUsd(durationSec: number, resolution: string): number {
  const rate = env.ratesUsdPerSec[resolution] ?? env.ratesUsdPerSec['720p'] ?? 0.07;
  return Number((durationSec * rate).toFixed(4));
}

function startOfTodayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function startOfMonthUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getUsageSummary(userId: string) {
  const settings = await prisma.appSetting.findUnique({ where: { userId } });
  const dailyBudgetUsd = settings?.dailyBudgetUsd ?? env.dailyLimitUsd;

  const [todayEntries, monthEntries] = await Promise.all([
    prisma.usageLedger.findMany({
      where: { userId, createdAt: { gte: startOfTodayUtc() }, isSimulated: false },
    }),
    prisma.usageLedger.findMany({
      where: { userId, createdAt: { gte: startOfMonthUtc() }, isSimulated: false },
    }),
  ]);

  const dailyConfirmedUsd = todayEntries
    .filter((e) => e.state === 'CONFIRMED')
    .reduce((sum, e) => sum + (e.actualUsd ?? e.estimatedUsd), 0);

  const dailyReservedUsd = todayEntries
    .filter((e) => e.state === 'RESERVED')
    .reduce((sum, e) => sum + e.estimatedUsd, 0);

  const monthlyConfirmedUsd = monthEntries
    .filter((e) => e.state === 'CONFIRMED')
    .reduce((sum, e) => sum + (e.actualUsd ?? e.estimatedUsd), 0);

  return {
    dailyBudgetUsd,
    dailyConfirmedUsd: Number(dailyConfirmedUsd.toFixed(4)),
    dailyReservedUsd: Number(dailyReservedUsd.toFixed(4)),
    remainingDailyUsd: Number(Math.max(0, dailyBudgetUsd - dailyConfirmedUsd - dailyReservedUsd).toFixed(4)),
    monthlyConfirmedUsd: Number(monthlyConfirmedUsd.toFixed(4)),
    warningThresholdPct: settings?.warningThresholdPct ?? 80,
    mockMode: settings?.mockMode ?? env.mockMode,
  };
}

/**
 * Atomic two-phase budget reservation before launching a generation job.
 * Simulated (MOCK_MODE) entries are tracked separately and never block free usage.
 */
export async function reserveBudget(params: {
  userId: string;
  versionId: string;
  estimatedUsd: number;
  isSimulated: boolean;
  description: string;
}) {
  return prisma.$transaction(async (tx) => {
    if (!params.isSimulated) {
      const settings = await tx.appSetting.findUnique({ where: { userId: params.userId } });
      const cap = settings?.dailyBudgetUsd ?? env.dailyLimitUsd;

      const entries = await tx.usageLedger.findMany({
        where: {
          userId: params.userId,
          createdAt: { gte: startOfTodayUtc() },
          isSimulated: false,
          state: { in: ['CONFIRMED', 'RESERVED'] },
        },
      });

      const used = entries.reduce((sum, e) => sum + (e.state === 'CONFIRMED' ? (e.actualUsd ?? e.estimatedUsd) : e.estimatedUsd), 0);
      if (used + params.estimatedUsd > cap) {
        throw new Error(
          `Daily spending limit exceeded ($${(used + params.estimatedUsd).toFixed(2)} > $${cap.toFixed(2)}).`,
        );
      }
    }

    return tx.usageLedger.create({
      data: {
        userId: params.userId,
        versionId: params.versionId,
        entryType: 'VIDEO_GENERATION',
        state: 'RESERVED',
        estimatedUsd: params.estimatedUsd,
        isSimulated: params.isSimulated,
        description: params.description,
      },
    });
  });
}

export async function confirmBudget(versionId: string, actualUsd: number) {
  await prisma.usageLedger.updateMany({
    where: { versionId, state: 'RESERVED' },
    data: { state: 'CONFIRMED', actualUsd },
  });
}

export async function releaseBudget(versionId: string) {
  await prisma.usageLedger.updateMany({
    where: { versionId, state: 'RESERVED' },
    data: { state: 'RELEASED', actualUsd: 0 },
  });
}
