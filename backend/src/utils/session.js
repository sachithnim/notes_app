const jwt = require('jsonwebtoken');
const config = require('../config');

const COOKIE_NAME = 'token';

// httpOnly: page JavaScript can't read the token, so an XSS bug can't steal it.
// sameSite lax: the browser doesn't send it with requests started by other
// sites (form posts, fetch), which blocks CSRF. The frontend reaches the API
// through its own domain (/api proxy), so the cookie is always first-party.
function cookieOptions() {
  return { httpOnly: true, secure: config.cookieSecure, sameSite: 'lax', path: '/' };
}

// Signs a token for the user and puts it in the cookie. The cookie expires
// together with the token.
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
