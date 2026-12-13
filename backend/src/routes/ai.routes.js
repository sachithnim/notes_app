const express = require('express');
const ai = require('../controllers/ai.controller');
const { authenticateToken } = require('../middleware/auth');
const { requireAi } = require('../middleware/require-ai');
const { validateObjectId } = require('../middleware/validate-object-id');
const { aiLimiter } = require('../middleware/rate-limit');

const router = express.Router();

router.get('/ai/status', authenticateToken, ai.aiStatus);
router.get(
  '/related-notes/:noteId',
  authenticateToken,
  requireAi,
  validateObjectId('noteId'),
  ai.relatedNotes
);

// Limited per user: every question costs money.
router.post('/ask-notes', authenticateToken, aiLimiter, requireAi, ai.askNotes);

module.exports = router;
