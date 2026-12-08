const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/user.model');
const { COOKIE_NAME } = require('../utils/session');

// The token comes from the httpOnly cookie. The Authorization header is still
// read for now, while the app and tests move over to the cookie.
function readToken(req) {
  if (req.cookies?.[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
  const authHeader = req.headers.authorization;
  return authHeader && authHeader.split(' ')[1];
}

function unauthorized(res, message) {
  return res.status(401).json({ error: true, message });
}

async function authenticateToken(req, res, next) {
  const token = readToken(req);
  if (!token) return unauthorized(res, 'Access token is missing');

  let payload;
  try {
    payload = jwt.verify(token, config.accessTokenSecret);
  } catch {
    return unauthorized(res, 'Invalid or expired token');
  }

  // A valid signature isn't enough: the session may have been ended since
  // (password changed, "log out everywhere", account deleted). Tokens from
  // before token versions existed have no tv and count as version 0.
  const user = await User.findById(payload.userId).select('+tokenVersion').lean();
  if (!user) return unauthorized(res, 'User no longer exists');
  if ((user.tokenVersion ?? 0) !== (payload.tv ?? 0)) {
    return unauthorized(res, 'Your session has ended. Please log in again.');
  }

  req.user = payload;
  return next();
}

module.exports = { authenticateToken };
