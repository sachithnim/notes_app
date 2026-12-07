function notFound(req, res) {
  res.status(404).json({ error: true, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express 5 forwards errors thrown in async handlers here automatically.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: true, message: 'Request body is not valid JSON' });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  res.status(err.status || 500).json({ error: true, message: 'Internal server error' });
}

module.exports = { notFound, errorHandler };
