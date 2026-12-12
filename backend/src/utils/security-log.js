// Security events (sign-ups, logins, password changes, deletions) as log
// lines with an "event" field, so they can be searched and alerted on.
// They name the user by ID only: no emails, names or passwords.
const EVENTS = {
  accountCreated: 'account.created',
  accountDeleted: 'account.deleted',
  loginSucceeded: 'auth.login',
  loginFailed: 'auth.login_failed',
  passwordChanged: 'auth.password_changed',
  passwordCheckFailed: 'auth.password_check_failed',
  loggedOutEverywhere: 'auth.logout_all',
};

// req.log adds the request ID; failures are warnings, the rest info.
function securityEvent(req, event, message, fields = {}) {
  const level = event.endsWith('_failed') ? 'warn' : 'info';
  req.log[level]({ event, ...fields }, message);
}

module.exports = { EVENTS, securityEvent };
