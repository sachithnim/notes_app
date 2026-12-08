const jwt = require('jsonwebtoken');
const config = require('../config');
const { COOKIE_NAME } = require('../utils/session');

// The token comes from the httpOnly cookie. The Authorization header is still
// read for now, while the app and tests move over to the cookie.
function readToken(req) {
  if (req.cookies?.[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  return authHeader && authHeader.split(' ')[1];
}

function authenticateToken(req, res, next) {
  const token = readToken(req);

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
