const express = require('express');
const request = require('supertest');
const { createLogger } = require('../src/utils/logger');
const { createHttpLogger } = require('../src/middleware/http-logger');
const { captureLogs } = require('./log-capture');

// A tiny app with the request logger writing to a stream the test reads.
function appWithLogs() {
  const { stream, lines } = captureLogs();
  const app = express();
  app.use(createHttpLogger(createLogger({ level: 'info', stream })));
  app.get('/ok', (req, res) => res.json({ ok: true }));
  app.get('/missing', (req, res) => res.status(404).json({}));
  app.get('/broken', (req, res) => res.status(500).json({}));
  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.get('/handler-log', (req, res) => {
    req.log.info('inside the handler');
    res.json({});
  });
  return { app, lines };
}

describe('request logging', () => {
  it('logs method, path, status and duration with the request ID', async () => {
    const { app, lines } = appWithLogs();
    const res = await request(app).get('/ok');

    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({
      level: 30,
      msg: 'GET /ok 200',
      req: { id: res.headers['x-request-id'], method: 'GET', path: '/ok' },
      res: { statusCode: 200 },
    });
    expect(typeof lines[0].responseTime).toBe('number');
  });

  it('logs 4xx as warnings and 5xx as errors', async () => {
    const { app, lines } = appWithLogs();
    await request(app).get('/missing');
    await request(app).get('/broken');

    expect(lines.map((line) => line.level)).toEqual([40, 50]);
  });

  it('leaves the query string out, so search terms are not logged', async () => {
    const { app, lines } = appWithLogs();
    await request(app).get('/ok?query=my%20secret%20plans');

    expect(lines[0].req.path).toBe('/ok');
    expect(JSON.stringify(lines)).not.toContain('secret');
  });

  it('does not log headers, so the login cookie stays out', async () => {
    const { app, lines } = appWithLogs();
    await request(app).get('/ok').set('Cookie', 'token=abc.def.ghi');

    expect(JSON.stringify(lines)).not.toContain('abc.def.ghi');
  });

  it('skips health checks', async () => {
    const { app, lines } = appWithLogs();
    await request(app).get('/health');

    expect(lines).toHaveLength(0);
  });

  it('tags a handler\'s own logs with the request ID', async () => {
    const { app, lines } = appWithLogs();
    const res = await request(app).get('/handler-log');

    const handlerLine = lines.find((line) => line.msg === 'inside the handler');
    expect(handlerLine.req.id).toBe(res.headers['x-request-id']);
  });
});
