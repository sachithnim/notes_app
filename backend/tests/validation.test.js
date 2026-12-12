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

  it('accepts emails up to 254 characters and rejects longer ones', () => {
    const at254 = `${'a'.repeat(242)}@example.com`;
    expect(at254).toHaveLength(254);
    expect(isValidEmail(at254)).toBe(true);
    expect(isValidEmail(`a${at254}`)).toBe(false);
  });

  it('answers at once for a huge crafted email (no slow regex)', () => {
    // Without the length check this takes several seconds.
    const crafted = `a@${'.'.repeat(100_000)}@`;
    const start = performance.now();
    expect(isValidEmail(crafted)).toBe(false);
    expect(performance.now() - start).toBeLessThan(50);
  });

  it('treats blank text as empty', () => {
    expect(isNonEmptyString(' x ')).toBe(true);
    expect(isNonEmptyString('  ')).toBe(false);
    expect(isNonEmptyString(undefined)).toBe(false);
  });
});
