const User = require('../models/user.model');
const { checkFullName, checkPasswordLength, isNonEmptyString } = require('../utils/validation');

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

// PUT /me/password — change the password; needs the current one.
async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};

  if (!isNonEmptyString(currentPassword)) return badRequest(res, 'Current password is required');
  if (!isNonEmptyString(newPassword)) return badRequest(res, 'New password is required');
  const passwordError = checkPasswordLength(newPassword);
  if (passwordError) return badRequest(res, passwordError);
  if (newPassword === currentPassword) {
    return badRequest(res, 'New password must be different from the current one');
  }

  const user = await findCurrentUser(req, res, { withPassword: true });
  if (!user) return undefined;

  // 400, not 401: the frontend treats any 401 as "your session is over".
  if (!(await user.comparePassword(currentPassword))) {
    return badRequest(res, 'Current password is incorrect');
  }

  user.password = newPassword; // hashed by the model's pre-save hook
  await user.save();

  return res.json({ error: false, message: 'Password changed' });
}

module.exports = { updateProfile, changePassword };
