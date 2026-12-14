const rateLimit = require('express-rate-limit');
const config = require('../config');

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

// Off in tests, where every request comes from one IP, unless skipInTests is false.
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

// Slows down password guessing; used on every route that checks a password.
const authLimiter = createRateLimiter({
  limit: config.authRateLimit,
  message: 'Too many attempts, please try again later',
});

const apiLimiter = createRateLimiter({
  limit: config.apiRateLimit,
  message: 'Too many requests, please slow down and try again in a few minutes',
});

// Per user, not IP; goes after authenticateToken, which sets req.user.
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
