const rateLimit = require('express-rate-limit');

// Slow down password guessing: at most 20 attempts per IP every 15 minutes.
// Used on every route that checks a password (log in, sign up, profile).
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { error: true, message: 'Too many attempts, please try again later' },
});

module.exports = { authLimiter };
