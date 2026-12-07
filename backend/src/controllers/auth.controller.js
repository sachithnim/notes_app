const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/user.model');

async function createAccount(req, res) {
  const { fullName, email, password } = req.body || {};

  if (!fullName) {
    return res.status(400).json({ error: true, message: 'Full name is required' });
  }
  if (!email) {
    return res.status(400).json({ error: true, message: 'Email is required' });
  }
  if (!password) {
    return res.status(400).json({ error: true, message: 'Password is required' });
  }

  const isUser = await User.findOne({ email });

  if (isUser) {
    return res.json({ error: true, message: 'User already exists' });
  }

  const user = new User({ fullName, email, password });
  await user.save();

  const accessToken = jwt.sign({ user }, config.accessTokenSecret, {
    expiresIn: '36000m',
  });

  return res.json({
    error: false,
    user,
    accessToken,
    message: 'Account created successfully',
  });
}

module.exports = { createAccount };
