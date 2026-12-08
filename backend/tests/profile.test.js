const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user.model');
const Note = require('../src/models/note.model');
const db = require('./db');
const { loginCookie } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const PASSWORD = 'secret123';

// Signs up a fresh user and returns their login cookie.
async function signUp(email = 'jane@example.com') {
  const res = await request(app)
    .post('/create-account')
    .send({ fullName: 'Jane Doe', email, password: PASSWORD });
  return loginCookie(res);
}

const auth = (cookie) => ({ Cookie: cookie });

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

describe('PUT /me/password', () => {
  const changePassword = (token, body) =>
    request(app).put('/me/password').set(auth(token)).send(body);

  const login = (password) =>
    request(app).post('/login').send({ email: 'jane@example.com', password });

  it('needs a token', async () => {
    const res = await request(app)
      .put('/me/password')
      .send({ currentPassword: PASSWORD, newPassword: 'newsecret1' });
    expect(res.status).toBe(401);
  });

  it('changes the password: the new one logs in, the old one does not', async () => {
    const token = await signUp();

    const res = await changePassword(token, {
      currentPassword: PASSWORD,
      newPassword: 'newsecret1',
    });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Password changed');
    expect((await login('newsecret1')).status).toBe(200);
    expect((await login(PASSWORD)).status).toBe(401);
  });

  it('stores the new password hashed, never as plain text', async () => {
    const token = await signUp();
    await changePassword(token, { currentPassword: PASSWORD, newPassword: 'newsecret1' });

    const user = await User.findOne({ email: 'jane@example.com' }).select('+password');
    expect(user.password).not.toBe('newsecret1');
    expect(user.password).toMatch(/^\$2[aby]\$/);
  });

  it('rejects a wrong current password with 400, so the app keeps the session', async () => {
    const token = await signUp();

    const res = await changePassword(token, {
      currentPassword: 'wrong-password',
      newPassword: 'newsecret1',
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Current password is incorrect');
    expect((await login(PASSWORD)).status).toBe(200);
  });

  it.each([
    ['no current password', { newPassword: 'newsecret1' }, 'Current password is required'],
    ['no new password', { currentPassword: PASSWORD }, 'New password is required'],
    [
      'a short new password',
      { currentPassword: PASSWORD, newPassword: '123' },
      'Password must be at least 6 characters',
    ],
    [
      'a new password over 72 bytes',
      { currentPassword: PASSWORD, newPassword: 'x'.repeat(73) },
      'Password must be at most 72 characters',
    ],
    [
      'the same password again',
      { currentPassword: PASSWORD, newPassword: PASSWORD },
      'New password must be different from the current one',
    ],
  ])('rejects %s', async (_, body, message) => {
    const token = await signUp();

    const res = await changePassword(token, body);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(message);
  });
});

describe('DELETE /me', () => {
  const deleteAccount = (token, body) => request(app).delete('/me').set(auth(token)).send(body);

  const addNote = (token, title) =>
    request(app).post('/add-note').set(auth(token)).send({ title, content: 'text' });

  it('needs a token', async () => {
    const res = await request(app).delete('/me').send({ password: PASSWORD });
    expect(res.status).toBe(401);
  });

  it('deletes the user and their notes, and leaves other users alone', async () => {
    const jane = await signUp('jane@example.com');
    const bob = await signUp('bob@example.com');
    await addNote(jane, 'Jane 1');
    await addNote(jane, 'Jane 2');
    await addNote(bob, 'Bob 1');

    const res = await deleteAccount(jane, { password: PASSWORD });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Account deleted');
    expect(await User.exists({ email: 'jane@example.com' })).toBeNull();
    expect(await User.exists({ email: 'bob@example.com' })).not.toBeNull();
    expect((await Note.find()).map((n) => n.title)).toEqual(['Bob 1']);
  });

  it('logs the old token out: it gets 401 afterwards', async () => {
    const token = await signUp();
    await deleteAccount(token, { password: PASSWORD });

    expect((await request(app).get('/get-user').set(auth(token))).status).toBe(401);
  });

  it('keeps everything when the password is wrong', async () => {
    const token = await signUp();
    await addNote(token, 'Keep me');

    const res = await deleteAccount(token, { password: 'wrong-password' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Password is incorrect');
    expect(await User.countDocuments()).toBe(1);
    expect(await Note.countDocuments()).toBe(1);
  });

  it('needs the password', async () => {
    const token = await signUp();

    const res = await deleteAccount(token, {});

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Password is required');
    expect(await User.countDocuments()).toBe(1);
  });
});
