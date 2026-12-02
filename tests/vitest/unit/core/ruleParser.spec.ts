import { describe, it, expect } from 'vitest';
import { parseRules, parseRuleNames, hasRequiredRule, splitRuleString } from '../../../../src/core/ruleParser';

describe('ruleParser', () => {
  describe('parseRules', () => {
    it('parses comma-separated rules (server-side grammar)', () => {
      const rules = parseRules('required,email');
      expect(rules).toHaveLength(2);
      expect(rules[0].name).toBe('required');
      expect(rules[0].params).toEqual([]);
      expect(rules[1].name).toBe('email');
      expect(rules[1].params).toEqual([]);
    });

    it('parses pipe-separated rules (Laravel grammar)', () => {
      const rules = parseRules('required|email');
      expect(rules.map(r => r.name)).toEqual(['required', 'email']);
    });

    it('parses mixed comma/pipe input', () => {
      expect(parseRules('required,email|phone').map(r => r.name)).toEqual(['required', 'email', 'phone']);
    });

    it('parses an array of strings with params', () => {
      const rules = parseRules(['required', 'min:3']);
      expect(rules).toHaveLength(2);
      expect(rules[0].name).toBe('required');
      expect(rules[1].name).toBe('min');
      expect(rules[1].params).toEqual(['3']);
    });

    it('splits a rule string that carries params on both delimiters', () => {
      const rules = parseRules('required,min:3|max:5,email');
      expect(rules.map(r => r.name)).toEqual(['required', 'min', 'max', 'email']);
      expect(rules[1].params).toEqual(['3']);
      expect(rules[2].params).toEqual(['5']);
    });

    it('treats regex:/^a|b$/ as ONE rule, pattern verbatim to the last slash', () => {
      const rules = parseRules('regex:/^a|b$/');
      expect(rules).toHaveLength(1);
      expect(rules[0].name).toBe('regex');
      expect(rules[0].params).toEqual(['/^a|b$/']);
    });

    it('does not split a regex pattern at an internal slash (negation set)', () => {
      const rules = parseRules('regex:/^a[^/]*b$/');
      expect(rules).toHaveLength(1);
      expect(rules[0].name).toBe('regex');
      expect(rules[0].params).toEqual(['/^a[^/]*b$/']);
    });

    it('treats not_regex like regex', () => {
      const rules = parseRules('not_regex:/^a|b$/');
      expect(rules).toHaveLength(1);
      expect(rules[0].name).toBe('not_regex');
      expect(rules[0].params).toEqual(['/^a|b$/']);
    });

    it('splits rules after a trailing regex pattern', () => {
      const rules = parseRules('regex:/^a|b$/,email');
      expect(rules).toHaveLength(2);
      expect(rules[0].name).toBe('regex');
      expect(rules[0].params).toEqual(['/^a|b$/']);
      expect(rules[1].name).toBe('email');
    });

    it('keeps commas inside a pattern verbatim', () => {
      const rules = parseRules('regex:/^[0-9]{3},4$/');
      expect(rules).toHaveLength(1);
      expect(rules[0].params).toEqual(['/^[0-9]{3},4$/']);
    });

    it('keeps non-numeric params as strings (length rules may count characters)', () => {
      const rules = parseRules('min:3');
      expect(rules[0].params).toEqual(['3']);
      expect(typeof rules[0].params[0]).toBe('string');
      // A comma after a rule's params that names no known rule continues the params; the
      // object form still carries non-string params (see rule-contract.spec.ts for the string grammar).
      const objectForm = parseRules([
        { name: 'between', params: [1, 10], message: 'custom between message' },
        { name: 'email', params: [] }
      ]);
      expect(objectForm.map(r => [r.name, r.params])).toEqual([
        ['between', [1, 10]],
        ['email', []]
      ]);
      expect(objectForm[0].message).toBe('custom between message');
    });

    it('preserves object-form rules without flattening them', () => {
      const rules = parseRules([
        { name: 'required', message: 'Заповніть поле' },
        { name: 'min', params: ['3'], message: 'Мінімум 3' }
      ]);
      expect(rules).toHaveLength(2);
      expect(rules[0].name).toBe('required');
      expect(rules[0].params).toEqual([]);
      expect(rules[0].message).toBe('Заповніть поле');
      expect(rules[1].name).toBe('min');
      expect(rules[1].params).toEqual(['3']);
      expect(rules[1].message).toBe('Мінімум 3');
    });

    it('parses object params that are not strings', () => {
      const rules = parseRules([{ name: 'between', params: [1, 10] }]);
      expect(rules[0].params).toEqual([1, 10]);
    });

    it('handles empty string, empty array and null', () => {
      expect(parseRules('')).toEqual([]);
      expect(parseRules([])).toEqual([]);
      expect(parseRules(null)).toEqual([]);
      expect(parseRules(undefined)).toEqual([]);
    });

    it('skips empty slots and trims whitespace', () => {
      expect(parseRules('required,,email').map(r => r.name)).toEqual(['required', 'email']);
      expect(parseRules(' required | email ').map(r => r.name)).toEqual(['required', 'email']);
    });
  });

  describe('splitRuleString', () => {
    it('splits on comma', () => {
      expect(splitRuleString('required,email')).toEqual(['required', 'email']);
    });

    it('splits on pipe', () => {
      expect(splitRuleString('required|email')).toEqual(['required', 'email']);
    });

    it('splits on newline', () => {
      expect(splitRuleString('required\nemail')).toEqual(['required', 'email']);
    });

    it('keeps a regex pattern whole', () => {
      expect(splitRuleString('regex:/^a|b$/|required')).toEqual(['regex:/^a|b$/', 'required']);
    });

    it('returns [] for an empty string', () => {
      expect(splitRuleString('')).toEqual([]);
    });
  });

  describe('parseRuleNames', () => {
    it('extracts names from a string', () => {
      expect(parseRuleNames('required,email')).toEqual(['required', 'email']);
    });

    it('extracts names from an array of strings', () => {
      expect(parseRuleNames(['required', 'min:3'])).toEqual(['required', 'min']);
    });
  });

  describe('hasRequiredRule', () => {
    it('is true when a rule named exactly "required" is present', () => {
      expect(hasRequiredRule('required,email')).toBe(true);
      expect(hasRequiredRule('email,required,min:5')).toBe(true);
      expect(hasRequiredRule(['required'])).toBe(true);
      expect(hasRequiredRule([{ name: 'required', message: 'Заповніть' }, { name: 'email' }])).toBe(true);
    });

    it('is false for required_* variants and absent rules', () => {
      expect(hasRequiredRule('required_if:x,1')).toBe(false);
      expect(hasRequiredRule('required_with:a,b')).toBe(false);
      expect(hasRequiredRule('required_without:a')).toBe(false);
      expect(hasRequiredRule('email,min:5')).toBe(false);
      expect(hasRequiredRule([])).toBe(false);
    });
  });
});
