const request = require('supertest');
const app = require('../src/app');
const db = require('./db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe('POST /create-account', () => {
  const newUser = { fullName: 'Jane Doe', email: 'jane@example.com', password: 'secret123' };

  it.each(['fullName', 'email', 'password'])('rejects a request without %s', async (field) => {
    const res = await request(app)
      .post('/create-account')
      .send({ ...newUser, [field]: '' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe(true);
  });

  it('creates an account and returns a token', async () => {
    const res = await request(app).post('/create-account').send(newUser);

    expect(res.status).toBe(200);
    expect(res.body.error).toBe(false);
    expect(res.body.accessToken).toEqual(expect.any(String));
  });
});

describe('authenticateToken', () => {
  const { authenticateToken } = require('../src/middleware/auth');
  const express = require('express');

  const protectedApp = express();
  protectedApp.get('/private', authenticateToken, (req, res) => res.json({ ok: true }));

  it('rejects requests without a token', async () => {
    const res = await request(protectedApp).get('/private');
    expect(res.status).toBe(401);
  });

  it('rejects requests with an invalid token', async () => {
    const res = await request(protectedApp).get('/private').set('Authorization', 'Bearer nope');
    expect(res.status).toBe(401);
  });
});
