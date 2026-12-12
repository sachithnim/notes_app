// Runs the real routes with the app's logger writing to memory, then checks
// the security events and that no personal data reaches the logs.
jest.mock('../src/utils/logger', () => {
  const actual = jest.requireActual('../src/utils/logger');
  const { captureLogs } = require('./log-capture');
  const { stream, lines } = captureLogs();
  const logger = actual.createLogger({ level: 'info', stream });
  logger.capturedLines = lines;
  return logger;
});

const request = require('supertest');
const app = require('../src/app');
const logger = require('../src/utils/logger');
const db = require('./db');
const { PASSWORD, loginCookie } = require('./helpers');

beforeAll(db.connect);
afterEach(async () => {
  await db.clear();
  logger.capturedLines.length = 0;
});
afterAll(db.close);

const EMAIL = 'jane@example.com';
const events = () => logger.capturedLines.filter((line) => line.event);
const eventNamed = (name) => events().find((line) => line.event === name);

async function signUp() {
  const res = await request(app)
    .post('/create-account')
    .send({ fullName: 'Jane Doe', email: EMAIL, password: PASSWORD });
  return { cookie: loginCookie(res), userId: res.body.user._id, requestId: res.headers['x-request-id'] };
}

describe('security events', () => {
  it('logs a sign-up with the user ID and request ID', async () => {
    const { userId, requestId } = await signUp();

    expect(eventNamed('account.created')).toMatchObject({
      level: 30,
      msg: 'Account created',
      userId,
      req: { id: requestId },
    });
  });

  it('logs logins and failed logins', async () => {
    const { userId } = await signUp();
    await request(app).post('/login').send({ email: EMAIL, password: PASSWORD });
    await request(app).post('/login').send({ email: EMAIL, password: 'wrong-password' });
    await request(app).post('/login').send({ email: 'nobody@example.com', password: 'x' });

    expect(eventNamed('auth.login')).toMatchObject({ level: 30, userId });
    const failures = events().filter((line) => line.event === 'auth.login_failed');
    expect(failures.map((line) => [line.level, line.knownUser])).toEqual([
      [40, true],
      [40, false],
    ]);
  });

  it('logs password changes and wrong current passwords', async () => {
    const { cookie, userId } = await signUp();
    await request(app)
      .put('/me/password')
      .set('Cookie', cookie)
      .send({ currentPassword: 'wrong-password', newPassword: 'another123' });
    await request(app)
      .put('/me/password')
      .set('Cookie', cookie)
      .send({ currentPassword: PASSWORD, newPassword: 'another123' });

    expect(eventNamed('auth.password_check_failed')).toMatchObject({
      level: 40,
      userId,
      action: 'change-password',
    });
    expect(eventNamed('auth.password_changed')).toMatchObject({ level: 30, userId });
  });

  it('logs "log out on all devices"', async () => {
    const { cookie, userId } = await signUp();
    await request(app).post('/logout-all').set('Cookie', cookie);

    expect(eventNamed('auth.logout_all')).toMatchObject({ userId });
  });

  it('logs an account deletion with how many notes went with it', async () => {
    const { cookie, userId } = await signUp();
    await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title: 'A', content: 'B' });
    await request(app).delete('/me').set('Cookie', cookie).send({ password: 'wrong-password' });
    await request(app).delete('/me').set('Cookie', cookie).send({ password: PASSWORD });

    expect(eventNamed('auth.password_check_failed')).toMatchObject({ action: 'delete-account' });
    expect(eventNamed('account.deleted')).toMatchObject({ userId, notesDeleted: 1 });
  });

  it('never logs an email, name, password or cookie', async () => {
    const { cookie } = await signUp();
    await request(app).post('/login').send({ email: EMAIL, password: 'wrong-password' });
    await request(app)
      .put('/me/password')
      .set('Cookie', cookie)
      .send({ currentPassword: PASSWORD, newPassword: 'another123' });

    const output = JSON.stringify(logger.capturedLines);
    expect(logger.capturedLines.length).toBeGreaterThan(0);
    for (const secret of [EMAIL, 'Jane Doe', PASSWORD, 'wrong-password', 'another123']) {
      expect(output).not.toContain(secret);
    }
    expect(output).not.toContain(cookie.split('=')[1]);
  });
});
