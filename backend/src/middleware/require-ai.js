const { getAi } = require('../ai');

// AI routes answer 503 when the server has no AI set up (AI_PROVIDER=off).
// Otherwise the providers are put on req.ai for the route to use.
function requireAi(req, res, next) {
  const ai = getAi();
  if (!ai) {
    return res
      .status(503)
      .json({ error: true, message: 'The AI features are not set up on this server' });
  }
  req.ai = ai;
  return next();
}

module.exports = { requireAi };
