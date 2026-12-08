const path = require('path');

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
  // Secure cookies are only sent over HTTPS. On by default in production;
  // set COOKIE_SECURE=false to run the production build over plain http
  // (e.g. docker compose on localhost).
  cookieSecure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : process.env.NODE_ENV === 'production',
};
