const express = require('express');
const request = require('supertest');
const { createLogger } = require('../src/utils/logger');
const { createHttpLogger } = require('../src/middleware/http-logger');
const { errorHandler } = require('../src/middleware/error');
const { captureLogs } = require('./log-capture');

function brokenApp() {
  const { stream, lines } = captureLogs();
  const app = express();
  app.use(createHttpLogger(createLogger({ level: 'info', stream })));
  app.get('/boom', () => {
    throw new Error('database password is hunter22');
  });
  app.use(errorHandler);
  return { app, lines };
}

describe('errorHandler with an unexpected error', () => {
  it('answers 500 with the request ID but not the error', async () => {
    const { app } = brokenApp();
    const res = await request(app).get('/boom');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: true,
      message: 'Internal server error',
      requestId: res.headers['x-request-id'],
    });
    expect(JSON.stringify(res.body)).not.toContain('hunter22');
  });

  it('logs the error and its stack, tagged with the request ID', async () => {
    const { app, lines } = brokenApp();
    const res = await request(app).get('/boom');

    const errorLine = lines.find((line) => line.msg === 'Unhandled error');
    expect(errorLine.level).toBe(50);
    expect(errorLine.req.id).toBe(res.headers['x-request-id']);
    expect(errorLine.err.message).toBe('database password is hunter22');
    expect(errorLine.err.stack).toContain('error-handler.test.js');
  });
});
