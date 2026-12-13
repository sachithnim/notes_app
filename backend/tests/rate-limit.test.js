const express = require('express');
const request = require('supertest');
const { createRateLimiter, createAiLimiter } = require('../src/middleware/rate-limit');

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

describe('createAiLimiter', () => {
  // Each request says who is logged in, as authenticateToken would.
  function aiApp(limit) {
    const app = express();
    app.use((req, res, next) => {
      req.user = { userId: req.get('x-user') };
      next();
    });
    app.use(createAiLimiter({ limit, skipInTests: false }));
    app.post('/ask', (req, res) => res.json({ ok: true }));
    return app;
  }

  it('counts each user separately, an hour at a time', async () => {
    const app = aiApp(1);
    const ask = (user) => request(app).post('/ask').set('x-user', user);

    expect((await ask('jane')).status).toBe(200);
    const blocked = await ask('jane');
    expect((await ask('john')).status).toBe(200);

    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toBe(
      "You've asked a lot of questions this hour. Please try again later."
    );
    expect(blocked.headers['ratelimit-policy']).toMatch(/w=3600/);
  });
});

