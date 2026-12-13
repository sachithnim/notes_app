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
  // Number of reverse proxies in front of the app (0 locally, usually 1 when deployed).
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // Login/sign-up/password attempts allowed per IP every 15 minutes.
  // End-to-end tests sign up many users from one IP and raise it.
  authRateLimit: Number(process.env.AUTH_RATE_LIMIT) || 20,
  // All requests allowed per IP every 15 minutes, on every route except
  // /health. Generous for one person (search-as-you-type included); it is
  // there to stop a script flooding the API.
  apiRateLimit: Number(process.env.API_RATE_LIMIT) || 1000,
  // Secure cookies are only sent over HTTPS. On by default in production;
  // set COOKIE_SECURE=false to run the production build over plain http
  // (e.g. docker compose on localhost).
  // How much to log: fatal, error, warn, info, debug, trace or silent.
  // Tests are silent unless LOG_LEVEL is set, so their output stays readable.
  logLevel: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
  // Readable, coloured logs instead of JSON when a person is watching the
  // terminal (npm run dev). Hosts and Docker pipe stdout, so they get JSON.
  logPretty: Boolean(process.stdout.isTTY) && process.env.NODE_ENV !== 'production',
  // On SIGTERM, how long requests in progress get to finish before the
  // process exits anyway. Keep it below the host's own limit (Docker's
  // default is 10 s; compose gives the api 15 s).
  shutdownTimeoutMs: Number(process.env.SHUTDOWN_TIMEOUT_MS) || 8000,
  // Keep idle connections open longer than the proxy in front of us (often
  // 60 s), so the proxy never reuses one Node has just closed (a random 502).
  keepAliveTimeoutMs: Number(process.env.KEEP_ALIVE_TIMEOUT_MS) || 65000,
  ai: readAiConfig(),
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : process.env.NODE_ENV === 'production',
};
