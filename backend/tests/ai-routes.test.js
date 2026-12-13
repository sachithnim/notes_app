const request = require('supertest');
const express = require('express');
const app = require('../src/app');
const config = require('../src/config');
const db = require('./db');
const { signUp } = require('./helpers');
const { requireAi } = require('../src/middleware/require-ai');
const { errorHandler } = require('../src/middleware/error');
const { AiUnavailableError } = require('../src/ai/errors');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);
afterEach(() => jest.restoreAllMocks());

let cookie;
beforeEach(async () => {
  ({ cookie } = await signUp());
});

// Turns the AI off for one test.
const aiOff = () => jest.replaceProperty(config, 'ai', { ...config.ai, provider: 'off' });

describe('GET /ai/status', () => {
  it('says AI is on when a provider is set', async () => {
    const res = await request(app).get('/ai/status').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ error: false, enabled: true });
  });

  it('says AI is off without one', async () => {
    aiOff();
    const res = await request(app).get('/ai/status').set('Cookie', cookie);

    expect(res.body.enabled).toBe(false);
  });

  it('needs a login', async () => {
    expect((await request(app).get('/ai/status')).status).toBe(401);
  });
});

describe('AI route plumbing', () => {
  // A tiny app with one AI route, to test the shared pieces on their own.
  const miniApp = (handler) =>
    express()
      .get('/x', requireAi, handler)
      .use(errorHandler);

  it('answers 503 when AI is off, before the route runs', async () => {
    aiOff();
    const handler = jest.fn();

    const res = await request(miniApp(handler)).get('/x');

    expect(res.status).toBe(503);
    expect(res.body.message).toBe('The AI features are not set up on this server');
    expect(handler).not.toHaveBeenCalled();
  });

  it('gives the route the providers', async () => {
    const res = await request(miniApp((req, res) => res.json({ model: req.ai.embeddingModel }))).get(
      '/x'
    );

    expect(res.body).toEqual({ model: 'fake' });
  });

  it('turns a provider failure into a 503 that says nothing about it', async () => {
    const res = await request(
      miniApp(() => {
        throw new AiUnavailableError('Voyage AI answered 401 with key sk-123');
      })
    ).get('/x');

    expect(res.status).toBe(503);
    expect(res.body.message).toBe('The AI service is not available right now. Please try again later.');
    expect(JSON.stringify(res.body)).not.toContain('sk-123');
  });
});
