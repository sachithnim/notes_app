const User = require('../models/user.model');
const Note = require('../models/note.model');
const { checkFullName, checkPasswordLength, isNonEmptyString } = require('../utils/validation');
const { startSession, endSession } = require('../utils/session');
const { EVENTS, securityEvent } = require('../utils/security-log');

function badRequest(res, message) {
  return res.status(400).json({ error: true, message });
}

// The token can outlive the account (deleted in another tab), so make sure the
// user still exists. Sends the 401 itself and returns null when it doesn't.
async function findCurrentUser(req, res, { withPassword = false } = {}) {
  const query = User.findById(req.user.userId).select('+tokenVersion');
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
    securityEvent(req, EVENTS.passwordCheckFailed, 'Wrong current password', {
      userId: user.id,
      action: 'change-password',
    });
    return badRequest(res, 'Current password is incorrect');
  }

  user.password = newPassword; // hashed by the model's pre-save hook
  // Ends every other session (someone who knew the old password is logged
  // out), then gives this browser a fresh cookie so it stays logged in.
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  startSession(res, user);
  securityEvent(req, EVENTS.passwordChanged, 'Password changed', { userId: user.id });

  return res.json({ error: false, message: 'Password changed' });
}

// DELETE /me — delete the account and all its notes; needs the password.
async function deleteAccount(req, res) {
  const { password } = req.body || {};

  if (!isNonEmptyString(password)) return badRequest(res, 'Password is required');

  const user = await findCurrentUser(req, res, { withPassword: true });
  if (!user) return undefined;

  if (!(await user.comparePassword(password))) {
    securityEvent(req, EVENTS.passwordCheckFailed, 'Wrong password', {
      userId: user.id,
      action: 'delete-account',
    });
    return badRequest(res, 'Password is incorrect');
  }

  // Notes first: if the second step fails, the user still exists and can try
  // again, instead of leaving notes that belong to nobody.
  const { deletedCount } = await Note.deleteMany({ userId: user._id });
  await user.deleteOne();
  endSession(res);
  securityEvent(req, EVENTS.accountDeleted, 'Account deleted', {
    userId: user.id,
    notesDeleted: deletedCount,
  });

  return res.json({ error: false, message: 'Account deleted' });
}

// POST /logout-all — end every session of this user, on every device.
async function logoutEverywhere(req, res) {
  const user = await findCurrentUser(req, res);
  if (!user) return undefined;

  user.tokenVersion = (user.tokenVersion ?? 0) + 1;
  await user.save();
  endSession(res);
  securityEvent(req, EVENTS.loggedOutEverywhere, 'Logged out on all devices', {
    userId: user.id,
  });

  return res.json({ error: false, message: 'Logged out on all devices' });
}

module.exports = { updateProfile, changePassword, deleteAccount, logoutEverywhere };
