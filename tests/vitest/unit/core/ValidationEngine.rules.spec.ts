import { describe, it, expect, beforeEach, vi } from 'vitest';

// The Logger is disabled by default (options.enabled = false), so unknown-rule
// warnings never reach console.warn in tests. Mock it to capture the warning
// call the engine makes through getLogger().
const warnMock = vi.fn();
vi.mock('../../../../src/utils/Logger', () => ({
  getLogger: () => ({
    warn: (key: string, message: string) => warnMock(key, message)
  })
}));

import { ValidationEngine, resetUnknownRuleWarnings } from '../../../../src/core/ValidationEngine';

describe('ValidationEngine - rule grammar & length-aware min/max', () => {
  let validationEngine: ValidationEngine;

  beforeEach(() => {
    warnMock.mockClear();
    validationEngine = new ValidationEngine();
  });

  describe('comma / pipe joined rules', () => {
    it('should read "required,email" as two rules and fail only required on an empty string', async () => {
      const result = await validationEngine.validateValue('', 'required,email');

      expect(result.valid).toBe(false);
      // `email` skips empty values, so only `required` reports an error
      expect(result.errors.length).toBe(1);
    });

    it('should read "required|email" as two rules and fail only required on an empty string', async () => {
      const result = await validationEngine.validateValue('', 'required|email');

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(1);
    });

    it('should fail email for an invalid email address', async () => {
      const result = await validationEngine.validateValue('ab', 'required,email');

      expect(result.valid).toBe(false);
      // `required` passes for a non-empty string; only `email` fails
      expect(result.errors.length).toBe(1);
      expect(result.errors[0]).toMatch(/email/i);
    });

    it('should pass a valid email through a comma joined rule', async () => {
      const result = await validationEngine.validateValue('user@example.com', 'required,email');

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should read an array of joined strings', async () => {
      const result = await validationEngine.validateValue('ab', ['required', 'min:3,email']);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(2);
    });
  });

  describe('min/max on strings count characters', () => {
    it('should fail min:3 for a two-character string', async () => {
      const result = await validationEngine.validateValue('ab', ['required', 'min:3']);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Minimum value is 3');
    });

    it('should pass min:3 for exactly three characters', async () => {
      const result = await validationEngine.validateValue('abc', ['required', 'min:3']);

      expect(result.valid).toBe(true);
    });

    it('should fail max:3 for four characters and pass for three', async () => {
      expect((await validationEngine.validateValue('abcd', 'max:3')).valid).toBe(false);
      expect((await validationEngine.validateValue('abc', 'max:3')).valid).toBe(true);
    });

    it('should measure a numeric string on a text field by length', async () => {
      expect((await validationEngine.validateValue('12', 'min:3')).valid).toBe(false);
      expect((await validationEngine.validateValue('123', 'min:3')).valid).toBe(true);
    });

    it('should ignore min/max for empty values', async () => {
      expect((await validationEngine.validateValue('', 'min:3')).valid).toBe(true);
      expect((await validationEngine.validateValue(null, 'max:3')).valid).toBe(true);
    });
  });

  describe('min/max/between on numeric fields compare the value', () => {
    const numberSchema: any = { type: 'number', key: 'age' };
    // Multi-param rules reach the engine as objects: the string grammar splits
    // on every top-level comma, so `between:1,10` is only expressible in object
    // form (or with pipe-joined params, which keep the same meaning).
    const betweenRule: any = { name: 'between', params: [1, 10] };

    it('should pass min:3 for the number 3 and fail for 2', async () => {
      expect((await validationEngine.validateValue(3, 'min:3', {}, numberSchema)).valid).toBe(true);
      expect((await validationEngine.validateValue(2, 'min:3', {}, numberSchema)).valid).toBe(false);
    });

    it('should compare the value for a numeric string on a numeric field', async () => {
      expect((await validationEngine.validateValue('2', 'min:3', {}, numberSchema)).valid).toBe(false);
      expect((await validationEngine.validateValue('3', 'min:3', {}, numberSchema)).valid).toBe(true);
    });

    it('should compare the value for a number even without a schema', async () => {
      expect((await validationEngine.validateValue(2, 'min:3')).valid).toBe(false);
      expect((await validationEngine.validateValue(3, 'max:5')).valid).toBe(true);
      expect((await validationEngine.validateValue(10, 'max:5')).valid).toBe(false);
    });

    it('should apply both bounds of between on a numeric field', async () => {
      expect((await validationEngine.validateValue(5, [betweenRule], {}, numberSchema)).valid).toBe(true);
      expect((await validationEngine.validateValue(10, [betweenRule], {}, numberSchema)).valid).toBe(true);
      expect((await validationEngine.validateValue(11, [betweenRule], {}, numberSchema)).valid).toBe(false);
      expect((await validationEngine.validateValue(0, [betweenRule], {}, numberSchema)).valid).toBe(false);
    });

    it('should use length for between on a string value', async () => {
      // 'abcd' has 4 characters: inside 2..3 as a value comparison would need
      // a number, but the length 4 is outside 2..3, so it must fail
      expect((await validationEngine.validateValue('abcd', [{ name: 'between', params: [2, 3] }])).valid).toBe(false);
      expect((await validationEngine.validateValue('abcd', [{ name: 'between', params: [1, 10] }])).valid).toBe(true);
    });

    it('should keep string params from a joined string working', async () => {
      const result = await validationEngine.validateValue(5, ['between:1|10'], {}, numberSchema);

      expect(result.valid).toBe(true);
    });

    // A non-numeric bound is skipped (the rule passes), not treated as an
    // error — pinning the Number.isNaN branch in min/max/between.
    it('should skip min when the bound is non-numeric', async () => {
      expect((await validationEngine.validateValue(1, 'min:abc', {}, numberSchema)).valid).toBe(true);
    });

    it('should skip max and between when a bound is non-numeric', async () => {
      expect((await validationEngine.validateValue(99, 'max:abc', {}, numberSchema)).valid).toBe(true);
      expect(
        (await validationEngine.validateValue(5, [{ name: 'between', params: [1, 'abc'] }], {}, numberSchema)).valid
      ).toBe(true);
    });
  });

  describe('rule objects', () => {
    it('should keep a custom message from an object rule', async () => {
      const result = await validationEngine.validateValue('', [
        { name: 'required', params: [], message: 'Custom error message' }
      ]);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Custom error message');
    });

    it('should keep object rules mixed with joined strings, strings first', async () => {
      const result = await validationEngine.validateValue('ab', [
        'min:3',
        { name: 'email', params: [], message: 'Bad email' }
      ]);

      expect(result.errors).toEqual(['Minimum value is 3', 'Bad email']);
    });

    // parseRules concatenates ALL parsed string fragments before ALL object
    // rules, so a mixed array is NOT validated in array order: the leading
    // object rule is re-ordered after the string rules. This test pins that
    // strings-first behaviour rather than array-order preservation.
    it('should reorder a leading object rule after the string rules', async () => {
      const result = await validationEngine.validateValue('ab', [
        { name: 'email', params: [], message: 'Bad email' },
        'min:3'
      ]);

      expect(result.valid).toBe(false);
      expect(result.errors).toEqual(['Minimum value is 3', 'Bad email']);
    });
  });

  describe('unknown rules', () => {
    // The warning is a once-per-name dev console.warn (see rule-contract.spec.ts for the modes).
    let consoleWarn: any;

    beforeEach(() => {
      resetUnknownRuleWarnings();
      consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      consoleWarn.mockClear();
    });

    it('should warn and skip an unknown rule from a joined string', async () => {
      const result = await validationEngine.validateValue('ab', 'required,whateverRule');

      expect(result.valid).toBe(true);
      expect(String(consoleWarn.mock.calls[0]?.[0])).toContain("Unknown validation rule 'whateverRule'");
    });

    it('should skip an unknown rule supplied as an object', async () => {
      const result = await validationEngine.validateValue('ab', [{ name: 'nope', params: [] }]);

      expect(result.valid).toBe(true);
      expect(String(consoleWarn.mock.calls[0]?.[0])).toContain("Unknown validation rule 'nope'");
    });
  });
});
