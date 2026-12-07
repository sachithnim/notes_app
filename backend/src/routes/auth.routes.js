const express = require('express');
const rateLimit = require('express-rate-limit');
const { createAccount, login, getUser } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Slow down password guessing: at most 20 auth attempts per IP every 15 minutes.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { error: true, message: 'Too many attempts, please try again later' },
});

router.post('/create-account', authLimiter, createAccount);
router.post('/login', authLimiter, login);
router.get('/get-user', authenticateToken, getUser);

module.exports = router;
