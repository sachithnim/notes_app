const { getAi } = require('../ai');

// Whether this server has AI set up, so the app knows to show its buttons.
function aiStatus(req, res) {
  return res.json({ error: false, enabled: getAi() !== null });
}

module.exports = { aiStatus };
