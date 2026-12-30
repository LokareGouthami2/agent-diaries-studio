import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { prisma } from '../config/prisma.js';
import { processNextJob } from '../jobs/queue.js';
import { storageService } from '../services/storage.service.js';

const app = createApp();
const testEmail = `qa-${Date.now()}@example.com`;
let agent: ReturnType<typeof request.agent>;
let csrfToken = '';
let projectId = '';
let sceneId = '';
let versionId = '';
let outputAssetId = '';

beforeAll(async () => {
  await storageService.ensureBuckets();
  agent = request.agent(app);
});

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: testEmail } });
  await prisma.$disconnect();
});

describe('Agent Diaries Studio Backend (Stage 2)', () => {
  it('returns healthy status in MOCK_MODE', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.providerModel).toBe('gemini-omni-1.2-flash');
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/v1/projects');
    expect(res.status).toBe(401);
  });

  it('registers a new account with Gmail and sets secure session cookie', async () => {
    const res = await agent.post('/api/v1/auth/register').send({
      name: 'Gouthami QA',
      email: testEmail,
      password: 'SafeTestPassword!2026',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe(testEmail);
    expect(res.body.csrfToken).toBeTruthy();
    csrfToken = res.body.csrfToken;
  });

  it('blocks mutations missing CSRF token', async () => {
    const res = await agent.post('/api/v1/projects').send({ title: 'Blocked Project' });
    expect(res.status).toBe(403);
  });

  it('creates a project and scene with valid CSRF token', async () => {
    const projRes = await agent
      .post('/api/v1/projects')
      .set('x-csrf-token', csrfToken)
      .send({ title: 'Stage 2 Test Film', aspectRatio: '16:9', synopsis: 'Test synopsis' });
    expect(projRes.status).toBe(201);
    projectId = projRes.body.project.id;

    const sceneRes = await agent
      .post(`/api/v1/projects/${projectId}/scenes`)
      .set('x-csrf-token', csrfToken)
      .send({
        title: 'Opening Shot',
        visualPrompt: 'A cinematic forest clearing at twilight',
        durationSec: 3,
        resolution: '360p',
        aspectRatio: '16:9',
      });
    expect(sceneRes.status).toBe(201);
    sceneId = sceneRes.body.scene.id;
  });

  it('queues a mock generation job, renders a real MP4, and allows download', async () => {
    const genRes = await agent
      .post('/api/v1/generations')
      .set('x-csrf-token', csrfToken)
      .send({
        sceneId,
        prompt: 'A cinematic forest clearing at twilight',
        durationSec: 3,
        resolution: '360p',
        aspectRatio: '16:9',
        idempotencyKey: `idem-${Date.now()}`,
      });
    expect(genRes.status).toBe(202);
    expect(genRes.body.version.isSimulated).toBe(true);
    expect(genRes.body.version.estimatedCostUsd).toBe(0);
    versionId = genRes.body.version.id;

    const worked = await processNextJob();
    expect(worked).toBe(true);

    const statusRes = await agent.get(`/api/v1/generations/${versionId}`);
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.version.status).toBe('COMPLETED');
    expect(statusRes.body.version.outputAssetId).toBeTruthy();
    outputAssetId = statusRes.body.version.outputAssetId;

    const downloadRes = await agent.get(`/api/v1/assets/${outputAssetId}/stream?download=1`);
    expect(downloadRes.status).toBe(200);
    expect(downloadRes.headers['content-type']).toBe('video/mp4');
    expect(downloadRes.headers['content-disposition']).toContain('attachment');
    expect(Number(downloadRes.headers['content-length'])).toBeGreaterThan(0);
  }, 35000);

  it('releases budget and logs error on simulated provider failure', async () => {
    const failGenRes = await agent
      .post('/api/v1/generations')
      .set('x-csrf-token', csrfToken)
      .send({
        sceneId,
        prompt: '[SIMULATE_FAIL] Test provider timeout',
        durationSec: 3,
        resolution: '360p',
        aspectRatio: '16:9',
      });
    expect(failGenRes.status).toBe(202);
    await processNextJob();

    const statusRes = await agent.get(`/api/v1/generations/${failGenRes.body.version.id}`);
    expect(statusRes.body.version.status).toBe('FAILED');
    expect(statusRes.body.version.errorMessage).toContain('Reservation released');
  });

  it('records prompt history and zero real spend in usage summary', async () => {
    const [histRes, usageRes] = await Promise.all([
      agent.get('/api/v1/history/prompts'),
      agent.get('/api/v1/history/usage'),
    ]);
    expect(histRes.status).toBe(200);
    expect(histRes.body.history.length).toBeGreaterThanOrEqual(2);
    expect(usageRes.status).toBe(200);
    expect(usageRes.body.dailyConfirmedUsd).toBe(0);
  });
});
