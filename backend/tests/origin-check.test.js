const express = require('express');
const request = require('supertest');
const { createOriginCheck } = require('../src/middleware/origin-check');

const APP_ORIGIN = 'http://localhost:5173';

function testApp() {
  const app = express();
  app.use(createOriginCheck([APP_ORIGIN]));
  app.get('/notes', (req, res) => res.json({ ok: true }));
  app.post('/add-note', (req, res) => res.json({ ok: true }));
  app.delete('/me', (req, res) => res.json({ ok: true }));
  return app;
}

describe('origin check', () => {
  it('lets the app itself change data', async () => {
    const res = await request(testApp()).post('/add-note').set('Origin', APP_ORIGIN);
    expect(res.status).toBe(200);
  });

  it('lets a request to the same origin through (the app behind nginx)', async () => {
    const app = testApp();
    const res = await request(app)
      .post('/add-note')
      .set('Host', 'localhost:3000')
      .set('Origin', 'http://localhost:3000');
    expect(res.status).toBe(200);
  });

  it.each(['post', 'delete'])('blocks a %s from another website', async (method) => {
    const res = await request(testApp())[method](method === 'post' ? '/add-note' : '/me').set(
      'Origin',
      'https://evil.example'
    );

    expect(res.status).toBe(403);
    expect(res.body).toEqual({
      error: true,
      message: 'This request came from another website and was blocked',
    });
  });

  it('blocks a cross-site request that sends no Origin', async () => {
    const res = await request(testApp()).post('/add-note').set('Sec-Fetch-Site', 'cross-site');
    expect(res.status).toBe(403);
  });

  it('allows same-site requests that send no Origin', async () => {
    const res = await request(testApp()).post('/add-note').set('Sec-Fetch-Site', 'same-origin');
    expect(res.status).toBe(200);
  });

  it('allows clients that are not browsers (no Origin, no Sec-Fetch-Site)', async () => {
    const res = await request(testApp()).post('/add-note');
    expect(res.status).toBe(200);
  });

  it('never blocks reading, so links from other sites still work', async () => {
    const res = await request(testApp()).get('/notes').set('Origin', 'https://evil.example');
    expect(res.status).toBe(200);
  });
});
