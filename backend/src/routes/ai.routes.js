const express = require('express');
const ai = require('../controllers/ai.controller');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/ai/status', authenticateToken, ai.aiStatus);

module.exports = router;
