const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// RFC 5321's limit, checked before the regex: a long crafted string makes the regex slow.
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 6;
// bcrypt ignores everything past 72 bytes.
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

function checkFullName(fullName) {
  if (!isNonEmptyString(fullName)) return 'Full name is required';
  if (fullName.trim().length > MAX_NAME_LENGTH) {
    return `Full name must be at most ${MAX_NAME_LENGTH} characters`;
  }
  return null;
}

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
