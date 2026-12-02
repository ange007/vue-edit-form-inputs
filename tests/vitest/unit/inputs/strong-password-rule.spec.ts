import { describe, it, expect, beforeEach } from 'vitest';

import { isStrongPassword, validationRules } from '../../../../src/utils/helpers';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';

// ─── Strong password validation rule ───────────────────────────────────────

describe('strong password validation rule', () => {
  it('accepts valid strong passwords', () => {
    expect(isStrongPassword('Password123!')).toBe(true);
    expect(isStrongPassword('Strong@Pass123')).toBe(true);
    expect(isStrongPassword('Test123$')).toBe(true);
    expect(isStrongPassword('MySecurePassword456#')).toBe(true);
  });

  it('rejects passwords that are too short', () => {
    expect(isStrongPassword('Pass1!')).toBe(false);
    expect(isStrongPassword('1234567!')).toBe(false);
    expect(isStrongPassword('')).toBe(true);
  });

  it('rejects passwords without uppercase letters', () => {
    expect(isStrongPassword('password123!')).toBe(false);
    expect(isStrongPassword('lowercase123@')).toBe(false);
  });

  it('rejects passwords without lowercase letters', () => {
    expect(isStrongPassword('PASSWORD123!')).toBe(false);
    expect(isStrongPassword('UPPERCASE456#')).toBe(false);
  });

  it('rejects passwords without numbers', () => {
    expect(isStrongPassword('NoNumbers!')).toBe(false);
    expect(isStrongPassword('AllLetters@')).toBe(false);
  });

  it('rejects passwords without special characters', () => {
    expect(isStrongPassword('NoSpecialPass123')).toBe(false);
    expect(isStrongPassword('PasswordWithoutSpecial123')).toBe(false);
  });

  it('accepts empty/null/undefined (required rule handles empties)', () => {
    expect(isStrongPassword('')).toBe(true);
    expect(isStrongPassword(null)).toBe(true);
    expect(isStrongPassword(undefined)).toBe(true);
  });

  describe('exposed as a usable named rule "strongPassword"', () => {
    let engine: ValidationEngine;

    beforeEach(() => {
      engine = new ValidationEngine();
      // Register the package rule by its name, the way a host wires it in.
      engine.registerRule('strongPassword', validationRules.strongPassword as any, 'Password is not strong enough');
    });

    it('is registered under the name "strongPassword" and visible to the engine', () => {
      expect(engine.hasRule('strongPassword')).toBe(true);
      expect(engine.getRules()).toContain('strongPassword');
    });

    it('accepts a valid password through the engine', async () => {
      const result = await engine.validateValue('Password123!', [{ name: 'strongPassword', params: [] }]);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('rejects an invalid password through the engine and reports the message', async () => {
      const result = await engine.validateValue('weakpass', [{ name: 'strongPassword', params: [] }]);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password is not strong enough');
    });

    it('parses a Laravel-style rule string ("strongPassword") the same way', async () => {
      const valid = await engine.validateValue('GoodPassword123$', 'strongPassword');
      expect(valid.valid).toBe(true);

      const invalid = await engine.validateValue('bad', 'strongPassword');
      expect(invalid.valid).toBe(false);
    });
  });
});
