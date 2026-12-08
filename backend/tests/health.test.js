const request = require('supertest');
const app = require('../src/app');
const db = require('./db');
const shutdownState = require('../src/utils/shutdown');

afterAll(db.close);

describe('GET /health', () => {
  it('returns 503 while the database is not connected', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'error', db: 'down' });
  });

  it('returns 200 once the database is connected', async () => {
    await db.connect();
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'up' });
  });

  it('is never cached', async () => {
    const res = await request(app).get('/health');
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('needs no login', async () => {
    const res = await request(app).get('/health');
    expect(res.status).not.toBe(401);
  });

  it('returns 503 while the API is shutting down', async () => {
    jest.spyOn(shutdownState, 'isShuttingDown').mockReturnValue(true);
    const res = await request(app).get('/health');
    jest.restoreAllMocks();

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'error', db: 'up', shuttingDown: true });
  });
});
