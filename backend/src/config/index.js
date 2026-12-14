const path = require('path');
const { readAiConfig } = require('./ai');

require('dotenv').config({
  path: path.join(__dirname, '..', '..', '.env'),
  quiet: true,
});

const required = ['MONGODB_URI', 'ACCESS_TOKEN_SECRET'];
const missing = required.filter((name) => !process.env[name]);

if (missing.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missing.join(', ')}. ` +
      'Copy backend/.env.example to backend/.env and fill them in.'
  );
}

module.exports = {
  mongodbUri: process.env.MONGODB_URI,
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  port: Number(process.env.PORT) || 8000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  // Reverse proxies in front of the app (0 locally, usually 1 when deployed).
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Per IP every 15 minutes; e2e tests raise it.
  authRateLimit: Number(process.env.AUTH_RATE_LIMIT) || 20,
  // Per IP every 15 minutes, except /health: stops a script flooding the API.
  apiRateLimit: Number(process.env.API_RATE_LIMIT) || 1000,
  // Defaults to on in production; false allows plain http (docker compose on localhost).
  // Tests are silent unless LOG_LEVEL is set.
  logLevel: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
  // Pretty logs in a terminal (npm run dev); hosts and Docker get JSON.
  logPretty: Boolean(process.stdout.isTTY) && process.env.NODE_ENV !== 'production',
  // Keep below the host's stop timeout (compose gives the api 15 s).
  shutdownTimeoutMs: Number(process.env.SHUTDOWN_TIMEOUT_MS) || 8000,
  // Longer than the proxy's idle timeout (often 60 s), or it may reuse a closed socket (502).
  keepAliveTimeoutMs: Number(process.env.KEEP_ALIVE_TIMEOUT_MS) || 65000,
  ai: readAiConfig(),
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : process.env.NODE_ENV === 'production',
};
