const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// The longest address mail servers accept (RFC 5321). Checked before the
// regex: on a long crafted string like "a@....@" the regex takes time that
// grows with the square of the length (about 5 s for a 100 kB body).
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 6;
// bcrypt only uses the first 72 bytes of a password and ignores the rest,
// so longer passwords would be weaker than they look.
const MAX_PASSWORD_BYTES = 72;
const MAX_NAME_LENGTH = 100;

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length <= MAX_EMAIL_LENGTH && EMAIL_REGEX.test(trimmed);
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
