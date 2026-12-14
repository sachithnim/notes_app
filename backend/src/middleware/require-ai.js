const { getAi } = require('../ai');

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
