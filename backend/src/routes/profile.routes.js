const express = require('express');
const { updateProfile, changePassword } = require('../controllers/profile.controller');
const { authenticateToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rate-limit');

const router = express.Router();

router.patch('/me', authenticateToken, updateProfile);
// Rate-limited, like login: it checks a password.
router.put('/me/password', authLimiter, authenticateToken, changePassword);

module.exports = router;
