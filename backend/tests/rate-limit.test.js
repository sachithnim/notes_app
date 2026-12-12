const express = require('express');
const request = require('supertest');
const { createRateLimiter } = require('../src/middleware/rate-limit');

function limitedApp(limit) {
  const app = express();
  app.use(createRateLimiter({ limit, message: 'Slow down', skipInTests: false }));
  app.get('/', (req, res) => res.json({ ok: true }));
  return app;
}

describe('createRateLimiter', () => {
  it('allows requests up to the limit, then answers 429 with a JSON message', async () => {
    const app = limitedApp(2);

    expect((await request(app).get('/')).status).toBe(200);
    expect((await request(app).get('/')).status).toBe(200);
    const blocked = await request(app).get('/');

    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({ error: true, message: 'Slow down' });
  });

  it('tells clients their limit and when it resets', async () => {
    const res = await request(limitedApp(5)).get('/');

    expect(res.headers['ratelimit-policy']).toMatch(/q=5/);
    expect(res.headers.ratelimit).toMatch(/r=4/);
  });
});
