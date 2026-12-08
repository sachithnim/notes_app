const {
  checkFullName,
  checkPasswordLength,
  isValidEmail,
  isNonEmptyString,
} = require('../src/utils/validation');

describe('checkFullName', () => {
  it('accepts a normal name', () => {
    expect(checkFullName('Jane Doe')).toBeNull();
  });

  it('measures the name without the spaces around it', () => {
    expect(checkFullName(`  ${'a'.repeat(100)}  `)).toBeNull();
  });

  it.each([[''], ['   '], [undefined], [null], [42]])('requires a name (%p)', (value) => {
    expect(checkFullName(value)).toBe('Full name is required');
  });

  it('rejects names over 100 characters', () => {
    expect(checkFullName('a'.repeat(101))).toBe('Full name must be at most 100 characters');
  });
});

describe('checkPasswordLength', () => {
  it('accepts 6 to 72 bytes', () => {
    expect(checkPasswordLength('123456')).toBeNull();
    expect(checkPasswordLength('x'.repeat(72))).toBeNull();
  });

  it('rejects short and long passwords', () => {
    expect(checkPasswordLength('12345')).toBe('Password must be at least 6 characters');
    expect(checkPasswordLength('x'.repeat(73))).toBe('Password must be at most 72 characters');
  });
});

describe('isValidEmail and isNonEmptyString', () => {
  it('checks email shape', () => {
    expect(isValidEmail(' jane@example.com ')).toBe(true);
    expect(isValidEmail('jane@example')).toBe(false);
    expect(isValidEmail(42)).toBe(false);
  });

  it('treats blank text as empty', () => {
    expect(isNonEmptyString(' x ')).toBe(true);
    expect(isNonEmptyString('  ')).toBe(false);
    expect(isNonEmptyString(undefined)).toBe(false);
  });
});
