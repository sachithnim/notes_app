const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const config = require('../src/config');
const User = require('../src/models/user.model');
const db = require('./db');
const { PASSWORD, loginCookie, signUp } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const login = async () => {
  const res = await request(app).post('/login').send({ email: 'jane@example.com', password: PASSWORD });
  return loginCookie(res);
};

const getUser = (cookie) => request(app).get('/get-user').set('Cookie', cookie);

describe('sessions', () => {
  it('two logins are two sessions that both work', async () => {
    const laptop = (await signUp()).cookie;
    const phone = await login();

    expect((await getUser(laptop)).status).toBe(200);
    expect((await getUser(phone)).status).toBe(200);
  });

  it('changing the password ends other sessions but keeps this one', async () => {
    const laptop = (await signUp()).cookie;
    const phone = await login();

    const res = await request(app)
      .put('/me/password')
      .set('Cookie', laptop)
      .send({ currentPassword: PASSWORD, newPassword: 'newsecret1' });
    const renewed = loginCookie(res);

    expect(renewed).toBeDefined();
    expect((await getUser(renewed)).status).toBe(200);

    const old = await getUser(phone);
    expect(old.status).toBe(401);
    expect(old.body.message).toBe('Your session has ended. Please log in again.');
    // The laptop's own old cookie is replaced, so it is ended too.
    expect((await getUser(laptop)).status).toBe(401);
  });

  it('a wrong current password changes nothing about sessions', async () => {
    const laptop = (await signUp()).cookie;

    await request(app)
      .put('/me/password')
      .set('Cookie', laptop)
      .send({ currentPassword: 'wrong-password', newPassword: 'newsecret1' });

    expect((await getUser(laptop)).status).toBe(200);
  });

  it('log out everywhere ends every session, and logging in again works', async () => {
    const laptop = (await signUp()).cookie;
    const phone = await login();

    const res = await request(app).post('/logout-all').set('Cookie', laptop);

    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'].join()).toMatch(/^token=;/);
    expect((await getUser(laptop)).status).toBe(401);
    expect((await getUser(phone)).status).toBe(401);
    expect((await getUser(await login())).status).toBe(200);
  });

  it('log out everywhere needs a login', async () => {
    expect((await request(app).post('/logout-all')).status).toBe(401);
  });

  it('deleting the account clears the cookie', async () => {
    const { cookie } = await signUp();

    const res = await request(app).delete('/me').set('Cookie', cookie).send({ password: PASSWORD });

    expect(res.headers['set-cookie'].join()).toMatch(/^token=;/);
  });

  it('accepts tokens issued before token versions existed (no tv)', async () => {
    const { user } = await signUp();
    const legacy = jwt.sign({ userId: user._id }, config.accessTokenSecret, { expiresIn: '1h' });

    expect((await getUser(`token=${legacy}`)).status).toBe(200);
  });

  it('never sends the token version to the client', async () => {
    const { cookie } = await signUp();
    await User.updateOne({}, { tokenVersion: 3 });
    const res = await request(app).post('/login').send({ email: 'jane@example.com', password: PASSWORD });

    expect(res.body.user).not.toHaveProperty('tokenVersion');
    expect((await getUser(cookie)).status).toBe(401);
  });
});
