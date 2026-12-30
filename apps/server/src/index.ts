import { createApp } from './app.js';
import { env } from './config/env.js';
import { recoverStaleJobs } from './jobs/queue.js';

async function main() {
  await recoverStaleJobs();
  const app = createApp();
  app.listen(env.PORT, () => {
    console.info(`Agent Diaries Studio API listening on http://localhost:${env.PORT}`);
    console.info(`Mode: MOCK_MODE=${env.MOCK_MODE} · DISABLE_PAID_PROVIDERS=${env.DISABLE_PAID_PROVIDERS}`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
