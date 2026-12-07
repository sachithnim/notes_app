const express = require('express');
const request = require('supertest');
const { authenticateToken } = require('../src/middleware/auth');

const app = express();
app.get('/private', authenticateToken, (req, res) => res.json({ user: req.user }));

describe('authenticateToken', () => {
  it('rejects requests without a token', async () => {
    const res = await request(app).get('/private');
    expect(res.status).toBe(401);
  });

  it('rejects requests with an invalid token', async () => {
    const res = await request(app).get('/private').set('Authorization', 'Bearer nope');
    expect(res.status).toBe(401);
  });
});
