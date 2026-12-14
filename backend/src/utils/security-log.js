// Searchable "event" log lines; users are named by ID only, never email or name.
const EVENTS = {
  accountCreated: 'account.created',
  accountDeleted: 'account.deleted',
  loginSucceeded: 'auth.login',
  loginFailed: 'auth.login_failed',
  passwordChanged: 'auth.password_changed',
  passwordCheckFailed: 'auth.password_check_failed',
  loggedOutEverywhere: 'auth.logout_all',
};

function securityEvent(req, event, message, fields = {}) {
  const level = event.endsWith('_failed') ? 'warn' : 'info';
  req.log[level]({ event, ...fields }, message);
}

module.exports = { EVENTS, securityEvent };
