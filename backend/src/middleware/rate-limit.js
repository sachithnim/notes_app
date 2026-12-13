const rateLimit = require('express-rate-limit');
const config = require('../config');

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

// At most `limit` requests per IP every 15 minutes (or `windowMs`), answered
// with a JSON 429 and the standard RateLimit headers. `keyGenerator` counts
// by something else than the IP. Off in the test environment, where every
// request comes from one IP, unless `skipInTests` is false.
function createRateLimiter({
  limit,
  message,
  windowMs = FIFTEEN_MINUTES,
  keyGenerator,
  skipInTests = true,
}) {
  return rateLimit({
    windowMs,
    limit,
    ...(keyGenerator && { keyGenerator }),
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

// Every question to the AI costs money, so each logged-in user may ask at
// most `limit` (AI_RATE_LIMIT, default 20) an hour, whatever their IP.
// Goes after authenticateToken, which sets req.user.
function createAiLimiter({ limit = config.ai.rateLimit, skipInTests = true } = {}) {
  return createRateLimiter({
    limit,
    windowMs: ONE_HOUR,
    keyGenerator: (req) => req.user.userId,
    message: "You've asked a lot of questions this hour. Please try again later.",
    skipInTests,
  });
}

const aiLimiter = createAiLimiter();

module.exports = { authLimiter, apiLimiter, aiLimiter, createRateLimiter, createAiLimiter };
