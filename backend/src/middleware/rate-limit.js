const rateLimit = require('express-rate-limit');
const config = require('../config');

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// At most `limit` requests per IP every 15 minutes, answered with a JSON 429
// and the standard RateLimit headers. Off in the test environment, where
// every request comes from one IP, unless `skipInTests` is false.
function createRateLimiter({ limit, message, skipInTests = true }) {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => skipInTests && process.env.NODE_ENV === 'test',
    message: { error: true, message },
  });
}

// Slow down password guessing: at most AUTH_RATE_LIMIT (default 20) attempts
// per IP every 15 minutes.
// Used on every route that checks a password (log in, sign up, profile).
const authLimiter = createRateLimiter({
  limit: config.authRateLimit,
  message: 'Too many attempts, please try again later',
});

// A ceiling for everything else: API_RATE_LIMIT (default 1000) requests per
// IP every 15 minutes.
const apiLimiter = createRateLimiter({
  limit: config.apiRateLimit,
  message: 'Too many requests, please slow down and try again in a few minutes',
});

module.exports = { authLimiter, apiLimiter, createRateLimiter };
