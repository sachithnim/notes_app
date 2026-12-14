function applyServerTimeouts(server, keepAliveTimeoutMs) {
  server.keepAliveTimeout = keepAliveTimeoutMs;
  // Longer than keepAliveTimeout, or Node can drop a connection mid-request.
  server.headersTimeout = keepAliveTimeoutMs + 1000;
  return server;
}

module.exports = { applyServerTimeouts };
