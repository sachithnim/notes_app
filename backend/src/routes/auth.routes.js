const express = require('express');
const { createAccount, login, getUser, logout } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rate-limit');

const router = express.Router();

router.post('/create-account', authLimiter, createAccount);
router.post('/login', authLimiter, login);
router.get('/get-user', authenticateToken, getUser);
router.post('/logout', logout);

module.exports = router;
