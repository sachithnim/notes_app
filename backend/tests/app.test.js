const request = require('supertest');
const app = require('../src/app');

describe('app', () => {
  it('GET / reports that the API is running', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.body.data).toMatch(/running/i);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe(true);
  });

  it('returns 400 for malformed JSON bodies', async () => {
    const res = await request(app)
      .post('/create-account')
      .set('Content-Type', 'application/json')
      .send('{"bad json"');

    expect(res.status).toBe(400);
  });
});

describe('security headers', () => {
  it('sets helmet headers', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });
});

describe('request IDs', () => {
  it('sends an X-Request-Id with every response, errors included', async () => {
    const ok = await request(app).get('/');
    const notFound = await request(app).get('/no-such-route');

    expect(ok.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
    expect(notFound.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe('caching', () => {
  it('tells browsers and proxies not to store API responses', async () => {
    const ok = await request(app).get('/');
    const unauthorised = await request(app).get('/get-all-notes');

    expect(ok.headers['cache-control']).toBe('no-store');
    expect(unauthorised.headers['cache-control']).toBe('no-store');
  });
});
