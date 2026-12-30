import { createApp } from './app.js';
import { env } from './config/env.js';
import { storageService } from './services/storage.service.js';
import { recoverStuckJobs, startJobWorker, stopJobWorker } from './jobs/queue.js';
import { prisma } from './config/prisma.js';

async function main() {
  await storageService.ensureBuckets();
  await recoverStuckJobs();
  startJobWorker(800);

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `[Agent Diaries Studio API] listening on http://localhost:${env.port} (MOCK_MODE=${env.mockMode})`,
    );
  });

  const shutdown = async () => {
    stopJobWorker();
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
