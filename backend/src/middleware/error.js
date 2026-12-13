const logger = require('../utils/logger');

function notFound(req, res) {
  res.status(404).json({ error: true, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express 5 forwards errors thrown in async handlers here automatically.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: true, message: 'Request body is not valid JSON' });
  }

  // Client errors raised by Express/body-parser (e.g. 413 payload too large).
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: true, message: err.message });
  }

  // Voyage AI or Claude is down or refused the call: not the user's fault,
  // and nothing about the provider's error is passed on.
  if (err.name === 'AiUnavailableError') {
    (req.log ?? logger).warn({ err }, 'AI provider unavailable');
    return res
      .status(503)
      .json({ error: true, message: 'The AI service is not available right now. Please try again later.' });
  }

  // Claude declined the question (a safety decision), even after the
  // fallback model: the request was understood but won't be answered.
  if (err.name === 'AiRefusedError') {
    return res.status(422).json({ error: true, message: "Sorry, I can't answer that question." });
  }

  // req.log carries the request ID; the message the user sees does not
  // include the error, so nothing internal leaks out.
  (req.log ?? logger).error({ err }, 'Unhandled error');

  // The ID lets a user's bug report be matched to this log line.
  res.status(500).json({ error: true, message: 'Internal server error', requestId: req.id });
}

module.exports = { notFound, errorHandler };
