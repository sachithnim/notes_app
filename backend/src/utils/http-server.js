// Timeouts for the HTTP server behind a hosting proxy.
function applyServerTimeouts(server, keepAliveTimeoutMs) {
  server.keepAliveTimeout = keepAliveTimeoutMs;
  // Must be longer than keepAliveTimeout, or Node can drop a connection
  // while the next request's headers are still arriving.
  server.headersTimeout = keepAliveTimeoutMs + 1000;
  return server;
}

module.exports = { applyServerTimeouts };
