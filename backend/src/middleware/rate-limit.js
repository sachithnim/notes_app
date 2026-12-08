const rateLimit = require('express-rate-limit');
const config = require('../config');

// Slow down password guessing: at most AUTH_RATE_LIMIT (default 20) attempts
// per IP every 15 minutes.
// Used on every route that checks a password (log in, sign up, profile).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.authRateLimit,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { error: true, message: 'Too many attempts, please try again later' },
});

module.exports = { authLimiter };
