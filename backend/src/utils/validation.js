const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;
// bcrypt only uses the first 72 bytes of a password and ignores the rest,
// so longer passwords would be weaker than they look.
const MAX_PASSWORD_BYTES = 72;
const MAX_NAME_LENGTH = 100;

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim());
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

// Returns an error message, or null when the name is acceptable.
function checkFullName(fullName) {
  if (!isNonEmptyString(fullName)) return 'Full name is required';
  if (fullName.trim().length > MAX_NAME_LENGTH) {
    return `Full name must be at most ${MAX_NAME_LENGTH} characters`;
  }
  return null;
}

// Returns an error message, or null when the password is acceptable.
function checkPasswordLength(password) {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    return `Password must be at most ${MAX_PASSWORD_BYTES} characters`;
  }
  return null;
}

module.exports = {
  isValidEmail,
  isNonEmptyString,
  checkPasswordLength,
  checkFullName,
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_BYTES,
  MAX_NAME_LENGTH,
};
