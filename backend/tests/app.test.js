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
