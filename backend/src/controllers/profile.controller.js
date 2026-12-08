const User = require('../models/user.model');
const { checkFullName } = require('../utils/validation');

function badRequest(res, message) {
  return res.status(400).json({ error: true, message });
}

// The token can outlive the account (deleted in another tab), so make sure the
// user still exists. Sends the 401 itself and returns null when it doesn't.
async function findCurrentUser(req, res, { withPassword = false } = {}) {
  const query = User.findById(req.user.userId);
  const user = await (withPassword ? query.select('+password') : query);
  if (!user) {
    res.status(401).json({ error: true, message: 'User no longer exists' });
  }
  return user;
}

// PATCH /me — change the name.
async function updateProfile(req, res) {
  const { fullName } = req.body || {};

  const nameError = checkFullName(fullName);
  if (nameError) return badRequest(res, nameError);

  const user = await findCurrentUser(req, res);
  if (!user) return undefined;

  user.fullName = fullName; // the schema trims it
  await user.save();

  return res.json({ error: false, user, message: 'Name updated' });
}

module.exports = { updateProfile };
