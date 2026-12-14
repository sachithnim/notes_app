const jwt = require('jsonwebtoken');
const config = require('../config');

const COOKIE_NAME = 'token';

// httpOnly: an XSS bug can't steal the token. sameSite lax: blocks CSRF.
function cookieOptions() {
  return { httpOnly: true, secure: config.cookieSecure, sameSite: 'lax', path: '/' };
}

function startSession(res, user) {
  const token = jwt.sign(
    { userId: user._id.toString(), tv: user.tokenVersion ?? 0 },
    config.accessTokenSecret,
    { expiresIn: config.jwtExpiresIn }
  );
  const { exp } = jwt.decode(token);
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), expires: new Date(exp * 1000) });
  return token;
}

function endSession(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

module.exports = { COOKIE_NAME, startSession, endSession };
