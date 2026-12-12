const request = require('supertest');
const app = require('../src/app');
const { version } = require('../package.json');

describe('API documentation', () => {
  it('serves the OpenAPI spec as JSON, without a login', async () => {
    const res = await request(app).get('/openapi.json');

    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.1.0');
    expect(res.body.info.version).toBe(version);
    expect(res.body.paths['/add-note']).toBeDefined();
  });

  it('redirects /docs to /docs/ with a relative URL, so a proxy prefix is kept', async () => {
    const res = await request(app).get('/docs');

    expect(res.status).toBe(301);
    expect(res.headers.location).toBe('docs/');
  });

  it('serves the interactive docs page', async () => {
    const res = await request(app).get('/docs/');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/html/);
    expect(res.text).toContain('<title>Notes API docs</title>');
  });

  it('serves the page script with the spec in it', async () => {
    const res = await request(app).get('/docs/swagger-ui-init.js');

    expect(res.status).toBe(200);
    expect(res.text).toContain('"title": "Notes API"');
  });
});
