const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/user.model');
const { isValidEmail, isNonEmptyString, MIN_PASSWORD_LENGTH } = require('../utils/validation');

function signToken(user) {
  return jwt.sign({ userId: user._id.toString() }, config.accessTokenSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function badRequest(res, message) {
  return res.status(400).json({ error: true, message });
}

async function createAccount(req, res) {
  const { fullName, email, password } = req.body || {};

  if (!isNonEmptyString(fullName)) return badRequest(res, 'Full name is required');
  if (!isNonEmptyString(email)) return badRequest(res, 'Email is required');
  if (!isValidEmail(email)) return badRequest(res, 'Please enter a valid email address');
  if (!isNonEmptyString(password)) return badRequest(res, 'Password is required');
  if (password.length < MIN_PASSWORD_LENGTH) {
    return badRequest(res, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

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
    throw err;
  }

  return res.status(201).json({
    error: false,
    user,
    accessToken: signToken(user),
    message: 'Account created successfully',
  });
}

async function login(req, res) {
  const { email, password } = req.body || {};

  if (!isNonEmptyString(email)) return badRequest(res, 'Email is required');
  if (!isNonEmptyString(password)) return badRequest(res, 'Password is required');

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  // Same message for "no such user" and "wrong password" so attackers can't probe emails.
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: true, message: 'Invalid email or password' });
  }

  return res.json({
    error: false,
    user,
    accessToken: signToken(user),
    message: 'Login successful',
  });
}

async function getUser(req, res) {
  const user = await User.findById(req.user.userId);

  if (!user) {
    return res.status(401).json({ error: true, message: 'User no longer exists' });
  }

  return res.json({ error: false, user, message: '' });
}

module.exports = { createAccount, login, getUser };
