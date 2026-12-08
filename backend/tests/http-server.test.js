const http = require('http');
const { applyServerTimeouts } = require('../src/utils/http-server');
const config = require('../src/config');

describe('applyServerTimeouts', () => {
  it('keeps idle connections longer than a typical proxy (60 s)', () => {
    expect(config.keepAliveTimeoutMs).toBeGreaterThan(60000);
  });

  it('sets keep-alive, with the headers timeout just above it', () => {
    const server = applyServerTimeouts(http.createServer(), 65000);

    expect(server.keepAliveTimeout).toBe(65000);
    expect(server.headersTimeout).toBe(66000);
  });
});
