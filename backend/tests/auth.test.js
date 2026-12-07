const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/user.model');
const db = require('./db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const newUser = { fullName: 'Jane Doe', email: 'Jane@Example.com', password: 'secret123' };

const signUp = (body = newUser) => request(app).post('/create-account').send(body);

describe('POST /create-account', () => {
  it.each(['fullName', 'email', 'password'])('rejects a request without %s', async (field) => {
    const res = await signUp({ ...newUser, [field]: '' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe(true);
  });

  it('rejects an invalid email', async () => {
    const res = await signUp({ ...newUser, email: 'not-an-email' });
    expect(res.status).toBe(400);
  });

  it('rejects a short password', async () => {
    const res = await signUp({ ...newUser, password: '123' });
    expect(res.status).toBe(400);
  });

  it('rejects a name over 100 characters with 400, not 500', async () => {
    const res = await signUp({ ...newUser, fullName: 'a'.repeat(101) });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Full name must be at most 100 characters');
  });

  it('accepts a name of exactly 100 characters', async () => {
    const res = await signUp({ ...newUser, fullName: 'a'.repeat(100) });
    expect(res.status).toBe(201);
  });

  it('rejects a password over 72 bytes, which bcrypt would truncate', async () => {
    const res = await signUp({ ...newUser, password: 'x'.repeat(73) });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Password must be at most 72 characters');
  });

  it('counts bytes, not characters (multi-byte characters)', async () => {
    // 25 "é" = 50 bytes is fine; 37 "é" = 74 bytes is too long.
    expect((await signUp({ ...newUser, password: 'é'.repeat(25) })).status).toBe(201);
    const res = await signUp({ ...newUser, email: 'b@example.com', password: 'é'.repeat(37) });
    expect(res.status).toBe(400);
  });

  it('creates an account, returns a token and never returns the password', async () => {
    const res = await signUp();

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user.email).toBe('jane@example.com');
    expect(res.body.user).not.toHaveProperty('password');

    const payload = jwt.decode(res.body.accessToken);
    expect(payload).toEqual(expect.objectContaining({ userId: res.body.user._id }));
    expect(payload).not.toHaveProperty('user');
  });

  it('stores a bcrypt hash, not the plain password', async () => {
    await signUp();
    const stored = await User.findOne({ email: 'jane@example.com' }).select('+password');

    expect(stored.password).not.toBe(newUser.password);
    expect(stored.password).toMatch(/^\$2[aby]\$/);
  });

  it('returns 409 for a duplicate email (case-insensitive)', async () => {
    await signUp();
    const res = await signUp({ ...newUser, email: 'JANE@example.com' });

    expect(res.status).toBe(409);
  });
});

describe('POST /login', () => {
  beforeEach(() => signUp());

  it('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/login')
      .send({ email: 'jane@example.com', password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user).not.toHaveProperty('password');
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(app)
      .post('/login')
      .send({ email: 'jane@example.com', password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('rejects an unknown email with the same message', async () => {
    const res = await request(app)
      .post('/login')
      .send({ email: 'nobody@example.com', password: 'whatever' });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
  });

  it('requires email and password', async () => {
    const res = await request(app).post('/login').send({});
    expect(res.status).toBe(400);
  });
});

describe('GET /get-user', () => {
  it('returns the logged-in user', async () => {
    const { body } = await signUp();

    const res = await request(app)
      .get('/get-user')
      .set('Authorization', `Bearer ${body.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual(
      expect.objectContaining({ fullName: 'Jane Doe', email: 'jane@example.com' })
    );
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/get-user');
    expect(res.status).toBe(401);
  });

  it('returns 401 when the user was deleted', async () => {
    const { body } = await signUp();
    await User.deleteMany({});

    const res = await request(app)
      .get('/get-user')
      .set('Authorization', `Bearer ${body.accessToken}`);

    expect(res.status).toBe(401);
  });
});
