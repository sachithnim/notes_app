const express = require('express');
const ai = require('../controllers/ai.controller');
const { authenticateToken } = require('../middleware/auth');
const { requireAi } = require('../middleware/require-ai');
const { validateObjectId } = require('../middleware/validate-object-id');

const router = express.Router();

router.get('/ai/status', authenticateToken, ai.aiStatus);
router.get(
  '/related-notes/:noteId',
  authenticateToken,
  requireAi,
  validateObjectId('noteId'),
  ai.relatedNotes
);

router.post('/ask-notes', authenticateToken, requireAi, ai.askNotes);

module.exports = router;
