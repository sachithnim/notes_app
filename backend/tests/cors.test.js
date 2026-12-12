const request = require('supertest');
const app = require('../src/app');
const config = require('../src/config');

describe('CORS', () => {
  it('lets CLIENT_URL send the login cookie', async () => {
    const res = await request(app)
      .options('/get-user')
      .set('Origin', config.clientUrl)
      .set('Access-Control-Request-Method', 'GET');

    expect(res.headers['access-control-allow-origin']).toBe(config.clientUrl);
    expect(res.headers['access-control-allow-credentials']).toBe('true');
  });

  it('does not allow other origins', async () => {
    const res = await request(app)
      .options('/get-user')
      .set('Origin', 'https://evil.example')
      .set('Access-Control-Request-Method', 'GET');

    expect(res.headers['access-control-allow-origin']).not.toBe('https://evil.example');
  });

  it('lets CLIENT_URL read the request ID', async () => {
    const res = await request(app).get('/').set('Origin', config.clientUrl);

    expect(res.headers['access-control-expose-headers']).toBe('X-Request-Id');
  });

  it('blocks a login attempt sent from another website', async () => {
    const res = await request(app)
      .post('/login')
      .set('Origin', 'https://evil.example')
      .send({ email: 'jane@example.com', password: 'secret123' });

    expect(res.status).toBe(403);
  });

  it('lets CLIENT_URL send requests that change data', async () => {
    const res = await request(app)
      .post('/logout')
      .set('Origin', config.clientUrl);

    expect(res.status).toBe(200);
  });
});
