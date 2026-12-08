const express = require('express');
const { updateProfile } = require('../controllers/profile.controller');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.patch('/me', authenticateToken, updateProfile);

module.exports = router;
