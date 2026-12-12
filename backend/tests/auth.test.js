const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/user.model');
const db = require('./db');
const { loginCookie } = require('./helpers');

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

  it('rejects an email longer than 254 characters', async () => {
    const res = await signUp({ ...newUser, email: `${'a'.repeat(243)}@example.com` });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Please enter a valid email address');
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

  it('creates an account, logs in with a cookie and never returns the password', async () => {
    const res = await signUp();

    expect(res.status).toBe(201);
    expect(loginCookie(res)).toBeDefined();
    expect(res.body.user.email).toBe('jane@example.com');
    expect(res.body.user).not.toHaveProperty('password');

    const payload = jwt.decode(loginCookie(res).slice('token='.length));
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
    expect(loginCookie(res)).toBeDefined();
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
    const cookie = loginCookie(await signUp());

    const res = await request(app).get('/get-user').set('Cookie', cookie);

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
    const cookie = loginCookie(await signUp());
    await User.deleteMany({});

    const res = await request(app).get('/get-user').set('Cookie', cookie);

    expect(res.status).toBe(401);
  });
});

describe('login cookie', () => {
  it('sets an httpOnly, SameSite=Lax cookie on sign-up', async () => {
    const res = await signUp();
    const header = res.headers['set-cookie'].find((c) => c.startsWith('token='));

    expect(header).toMatch(/HttpOnly/);
    expect(header).toMatch(/SameSite=Lax/);
    expect(header).toMatch(/Path=\//);
    expect(header).toMatch(/Expires=/);
  });

  it('is not Secure in tests (plain http); production turns it on', async () => {
    const res = await signUp();
    expect(res.headers['set-cookie'].join()).not.toMatch(/Secure/);
  });

  it('expires together with the token', async () => {
    const res = await signUp();
    const header = res.headers['set-cookie'].find((c) => c.startsWith('token='));
    const expires = new Date(header.match(/Expires=([^;]+)/)[1]).getTime() / 1000;
    const { exp } = jwt.decode(loginCookie(res).slice('token='.length));

    expect(Math.abs(expires - exp)).toBeLessThanOrEqual(1);
  });

  it('sets the cookie on login too', async () => {
    await signUp();
    const res = await request(app)
      .post('/login')
      .send({ email: 'jane@example.com', password: newUser.password });

    expect(loginCookie(res)).toBeDefined();
  });

  it('does not set a cookie for a failed login', async () => {
    await signUp();
    const res = await request(app)
      .post('/login')
      .send({ email: 'jane@example.com', password: 'wrong-password' });

    expect(loginCookie(res)).toBeUndefined();
  });

  it('logs the user in on the next request', async () => {
    const cookie = loginCookie(await signUp());

    const res = await request(app).get('/get-user').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('jane@example.com');
  });

  it('rejects a cookie with a tampered token', async () => {
    const res = await request(app).get('/get-user').set('Cookie', 'token=not-a-real-token');
    expect(res.status).toBe(401);
  });
});

describe('POST /logout', () => {
  it('clears the cookie', async () => {
    const res = await request(app).post('/logout');
    const header = res.headers['set-cookie'].find((c) => c.startsWith('token='));

    expect(res.status).toBe(200);
    expect(header).toMatch(/^token=;/);
    expect(header).toMatch(/Expires=Thu, 01 Jan 1970/);
  });

  it('works without being logged in', async () => {
    const res = await request(app).post('/logout').set('Cookie', 'token=expired-or-garbage');
    expect(res.status).toBe(200);
  });

  it('logs the browser out: a cookie jar has no token afterwards', async () => {
    const agent = request.agent(app);
    await agent.post('/create-account').send(newUser);
    expect((await agent.get('/get-user')).status).toBe(200);

    await agent.post('/logout');

    expect((await agent.get('/get-user')).status).toBe(401);
  });
});

describe('the token stays out of reach of page JavaScript', () => {
  it('is not in the sign-up or login response body', async () => {
    const created = await signUp();
    const loggedIn = await request(app)
      .post('/login')
      .send({ email: 'jane@example.com', password: newUser.password });

    expect(created.body).not.toHaveProperty('accessToken');
    expect(loggedIn.body).not.toHaveProperty('accessToken');
  });

  it('is not accepted from an Authorization header any more', async () => {
    const token = loginCookie(await signUp()).slice('token='.length);

    const res = await request(app).get('/get-user').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(401);
  });
});
