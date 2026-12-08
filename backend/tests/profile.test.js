const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user.model');
const db = require('./db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const PASSWORD = 'secret123';

// Signs up a fresh user and returns their token.
async function signUp(email = 'jane@example.com') {
  const res = await request(app)
    .post('/create-account')
    .send({ fullName: 'Jane Doe', email, password: PASSWORD });
  return res.body.accessToken;
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('PATCH /me', () => {
  it('needs a token', async () => {
    const res = await request(app).patch('/me').send({ fullName: 'New Name' });
    expect(res.status).toBe(401);
  });

  it('changes the name and trims it', async () => {
    const token = await signUp();

    const res = await request(app)
      .patch('/me')
      .set(auth(token))
      .send({ fullName: '  Jane Smith  ' });

    expect(res.status).toBe(200);
    expect(res.body.user.fullName).toBe('Jane Smith');
    expect(res.body.user.password).toBeUndefined();
    expect((await User.findOne({ email: 'jane@example.com' })).fullName).toBe('Jane Smith');
  });

  it.each([
    ['an empty name', '   ', 'Full name is required'],
    ['a missing name', undefined, 'Full name is required'],
    ['a name that is not text', 42, 'Full name is required'],
    ['a name over 100 characters', 'a'.repeat(101), 'Full name must be at most 100 characters'],
  ])('rejects %s', async (_, fullName, message) => {
    const token = await signUp();

    const res = await request(app).patch('/me').set(auth(token)).send({ fullName });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(message);
  });

  it('does not let the name change touch other fields', async () => {
    const token = await signUp();

    await request(app)
      .patch('/me')
      .set(auth(token))
      .send({ fullName: 'Jane', email: 'evil@example.com', password: 'hacked1' });

    const user = await User.findOne({ email: 'jane@example.com' }).select('+password');
    expect(user).not.toBeNull();
    expect(await user.comparePassword(PASSWORD)).toBe(true);
  });

  it('answers 401 when the account no longer exists', async () => {
    const token = await signUp();
    await User.deleteMany({});

    const res = await request(app).patch('/me').set(auth(token)).send({ fullName: 'Jane' });

    expect(res.status).toBe(401);
  });
});
