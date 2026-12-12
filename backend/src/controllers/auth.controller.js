const User = require('../models/user.model');
const {
  isValidEmail,
  isNonEmptyString,
  checkPasswordLength,
  checkFullName,
} = require('../utils/validation');
const { startSession, endSession } = require('../utils/session');
const { EVENTS, securityEvent } = require('../utils/security-log');

function badRequest(res, message) {
  return res.status(400).json({ error: true, message });
}

async function createAccount(req, res) {
  const { fullName, email, password } = req.body || {};

  const nameError = checkFullName(fullName);
  if (nameError) return badRequest(res, nameError);
  if (!isNonEmptyString(email)) return badRequest(res, 'Email is required');
  if (!isValidEmail(email)) return badRequest(res, 'Please enter a valid email address');
  if (!isNonEmptyString(password)) return badRequest(res, 'Password is required');
  const passwordError = checkPasswordLength(password);
  if (passwordError) return badRequest(res, passwordError);

  const normalizedEmail = email.trim().toLowerCase();

  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ error: true, message: 'User already exists' });
  }

  let user;
  try {
    user = await User.create({ fullName, email: normalizedEmail, password });
  } catch (err) {
    // Two sign-ups with the same email at the same moment: the unique index catches it.
    if (err.code === 11000) {
      return res.status(409).json({ error: true, message: 'User already exists' });
    }
    // Safety net: any other schema rule the checks above missed is still a 400, not a 500.
    if (err.name === 'ValidationError') {
      return badRequest(res, Object.values(err.errors)[0]?.message || 'Invalid user data');
    }
    throw err;
  }

  // The token goes only into the httpOnly cookie, never into the body, so
  // page JavaScript never sees it.
  startSession(res, user);
  securityEvent(req, EVENTS.accountCreated, 'Account created', { userId: user.id });
  return res.status(201).json({ error: false, user, message: 'Account created successfully' });
}

async function login(req, res) {
  const { email, password } = req.body || {};

  if (!isNonEmptyString(email)) return badRequest(res, 'Email is required');
  if (!isNonEmptyString(password)) return badRequest(res, 'Password is required');

  // +tokenVersion: the new token must carry the user's current version, or
  // it is rejected right away after a "log out everywhere".
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    '+password +tokenVersion'
  );

  // Same message for "no such user" and "wrong password" so attackers can't probe emails.
  if (!user || !(await user.comparePassword(password))) {
    // No email in the log: it would put personal data, and typos of real
    // passwords pasted into the email field, into the logs.
    securityEvent(req, EVENTS.loginFailed, 'Login failed', { knownUser: Boolean(user) });
    return res.status(401).json({ error: true, message: 'Invalid email or password' });
  }

  startSession(res, user);
  securityEvent(req, EVENTS.loginSucceeded, 'Logged in', { userId: user.id });
  return res.json({ error: false, user, message: 'Login successful' });
}

async function getUser(req, res) {
  const user = await User.findById(req.user.userId);

  if (!user) {
    return res.status(401).json({ error: true, message: 'User no longer exists' });
  }

  return res.json({ error: false, user, message: '' });
}

// Clears this browser's cookie. No login needed: logging out with an expired
// or missing cookie still succeeds, so the app can always reach the login page.
function logout(req, res) {
  endSession(res);
  return res.json({ error: false, message: 'Logged out' });
}

module.exports = { createAccount, login, getUser, logout };
