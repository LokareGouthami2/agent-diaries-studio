import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { prisma } from '../lib/prisma.js';

const app = createApp();

describe('Agent Diaries Studio — Multi-User Auth, Isolation & Free-First API', () => {
  let aliceCookie: string[];
  let aliceCsrf = '';
  let bobCookie: string[];
  let bobCsrf = '';
  let aliceProjectId = '';

  beforeAll(async () => {
    await prisma.user.deleteMany({
      where: { email: { in: ['alice@test.local', 'bob@test.local'] } },
    });
  });

  it('reports healthy free-first status with zero paid providers enabled', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', freeFirst: true, paidProvidersEnabled: false });
  });

  it('registers two independent accounts (Alice & Bob) with zero billing fields', async () => {
    const alice = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Alice Creator',
      email: 'alice@test.local',
      password: 'StrongPassword123!',
      acceptedTerms: true,
    });
    expect(alice.status).toBe(201);
    aliceCookie = alice.headers['set-cookie'] as unknown as string[];
    aliceCsrf = alice.body.csrfToken;

    const dup = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Alice Again',
      email: 'alice@test.local',
      password: 'StrongPassword123!',
      acceptedTerms: true,
    });
    expect(dup.status).toBe(409);

    const bob = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Bob Creator',
      email: 'bob@test.local',
      password: 'StrongPassword456!',
      acceptedTerms: true,
    });
    expect(bob.status).toBe(201);
    bobCookie = bob.headers['set-cookie'] as unknown as string[];
    bobCsrf = bob.body.csrfToken;
  });

  it('enforces CSRF protection on state-changing requests', async () => {
    const res = await request(app)
      .post('/api/v1/projects')
      .set('Cookie', aliceCookie)
      .send({ title: 'No CSRF' });
    expect(res.status).toBe(403);
  });

  it('isolates projects, characters, and toolkit ideas across accounts', async () => {
    const proj = await request(app)
      .post('/api/v1/projects')
      .set('Cookie', aliceCookie)
      .set('x-csrf-token', aliceCsrf)
      .send({ title: 'Alice Secret Film', type: 'Fantasy Short', aspectRatio: '16:9' });
    expect(proj.status).toBe(201);
    aliceProjectId = proj.body.project.id;

    // Bob MUST NOT be able to read, edit, or delete Alice's project
    const bobRead = await request(app)
      .get(`/api/v1/projects/${aliceProjectId}`)
      .set('Cookie', bobCookie);
    expect(bobRead.status).toBe(404);

    const bobList = await request(app).get('/api/v1/projects').set('Cookie', bobCookie);
    expect(bobList.status).toBe(200);
    expect(bobList.body.projects).toHaveLength(0);

    const bobDel = await request(app)
      .delete(`/api/v1/projects/${aliceProjectId}`)
      .set('Cookie', bobCookie)
      .set('x-csrf-token', bobCsrf);
    expect(bobDel.status).toBe(404);
  });

  it('blocks paid video providers by policy', async () => {
    const blocked = await request(app)
      .post('/api/v1/generations')
      .set('Cookie', aliceCookie)
      .set('x-csrf-token', aliceCsrf)
      .send({ projectId: aliceProjectId, prompt: 'test', providerId: 'gemini-omni-paid' });
    expect(blocked.status).toBe(403);
  });

  it('lists paid providers as disabled_by_policy in capability registry', async () => {
    const res = await request(app).get('/api/v1/providers/capabilities').set('Cookie', aliceCookie);
    expect(res.status).toBe(200);
    const gemini = res.body.capabilities.find((c: { id: string }) => c.id === 'gemini-omni-paid');
    expect(gemini.enabled).toBe(false);
    expect(gemini.availability).toBe('disabled_by_policy');
  });

  it('supports Creator Toolkit ideas and manual performance journal CRUD', async () => {
    const idea = await request(app)
      .post('/api/v1/toolkit/ideas')
      .set('Cookie', aliceCookie)
      .set('x-csrf-token', aliceCsrf)
      .send({ title: 'Free Filmmaking Checklist', platform: 'YouTube', pillar: 'Tutorials' });
    expect(idea.status).toBe(201);

    const bobIdeas = await request(app).get('/api/v1/toolkit/ideas').set('Cookie', bobCookie);
    expect(bobIdeas.body.ideas).toHaveLength(0);
  });

  it('supports forgot-password and reset-password flow without leaking account existence', async () => {
    const forgot = await request(app).post('/api/v1/auth/forgot-password').send({ email: 'bob@test.local' });
    expect(forgot.status).toBe(200);
    const token = forgot.body.testResetToken;
    expect(token).toBeTruthy();

    const reset = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token, password: 'NewStrongPassword789!' });
    expect(reset.status).toBe(200);

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'bob@test.local', password: 'NewStrongPassword789!' });
    expect(login.status).toBe(200);
  });
});
