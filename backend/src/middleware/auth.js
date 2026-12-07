const jwt = require('jsonwebtoken');
const config = require('../config');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: true, message: 'Access token is missing' });
  }

  jwt.verify(token, config.accessTokenSecret, (err, payload) => {
    if (err) {
      return res.status(401).json({ error: true, message: 'Invalid or expired token' });
    }
    req.user = payload;
    next();
  });
}

module.exports = { authenticateToken };
