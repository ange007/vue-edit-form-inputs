import { describe, it, expect } from 'vitest';
import { evaluateCondition, normalizeRule } from '../../../../src/utils/conditionEval';

describe('evaluateCondition', () => {
  describe('equals', () => {
    it('matches strict equality', () => {
      expect(evaluateCondition('a', 'a', 'equals')).toBe(true);
      expect(evaluateCondition(5, 5, 'equals')).toBe(true);
      expect(evaluateCondition(true, true, 'equals')).toBe(true);
    });

    it('returns false for non-matching values', () => {
      expect(evaluateCondition('a', 'b', 'equals')).toBe(false);
      expect(evaluateCondition(5, '5', 'equals')).toBe(false);
    });

    it('default operator is equals', () => {
      expect(evaluateCondition('x', 'x')).toBe(true);
      expect(evaluateCondition('x', 'y')).toBe(false);
    });
  });

  describe('not_equals', () => {
    it('inverts equals', () => {
      expect(evaluateCondition('a', 'b', 'not_equals')).toBe(true);
      expect(evaluateCondition(5, 5, 'not_equals')).toBe(false);
    });
  });

  describe('contains', () => {
    it('checks array membership', () => {
      expect(evaluateCondition(['a', 'b'], 'a', 'contains')).toBe(true);
      expect(evaluateCondition(['a', 'b'], 'c', 'contains')).toBe(false);
    });

    it('checks string substring', () => {
      expect(evaluateCondition('hello world', 'world', 'contains')).toBe(true);
      expect(evaluateCondition('hello', 'xyz', 'contains')).toBe(false);
    });

    it('handles null/undefined', () => {
      expect(evaluateCondition(null, 'x', 'contains')).toBe(false);
      expect(evaluateCondition(undefined, 'x', 'contains')).toBe(false);
    });
  });

  describe('not_contains', () => {
    it('inverts contains', () => {
      expect(evaluateCondition(['a'], 'b', 'not_contains')).toBe(true);
      expect(evaluateCondition('hello', 'world', 'not_contains')).toBe(true);
      expect(evaluateCondition(['a'], 'a', 'not_contains')).toBe(false);
    });
  });

  describe('greater_than / less_than', () => {
    it('numeric comparison', () => {
      expect(evaluateCondition(10, 5, 'greater_than')).toBe(true);
      expect(evaluateCondition(5, 10, 'greater_than')).toBe(false);
      expect(evaluateCondition(5, 10, 'less_than')).toBe(true);
      expect(evaluateCondition(10, 5, 'less_than')).toBe(false);
    });

    it('coerces strings to numbers', () => {
      expect(evaluateCondition('10', '5', 'greater_than')).toBe(true);
    });
  });

  describe('empty / not_empty', () => {
    it('detects empty values', () => {
      expect(evaluateCondition('', null, 'empty')).toBe(true);
      expect(evaluateCondition(null, null, 'empty')).toBe(true);
      expect(evaluateCondition(undefined, null, 'empty')).toBe(true);
      expect(evaluateCondition([], null, 'empty')).toBe(true);
      expect(evaluateCondition({}, null, 'empty')).toBe(true);
    });

    it('detects non-empty values', () => {
      expect(evaluateCondition('a', null, 'empty')).toBe(false);
      expect(evaluateCondition([1], null, 'empty')).toBe(false);
      expect(evaluateCondition({ a: 1 }, null, 'empty')).toBe(false);
      expect(evaluateCondition(0, null, 'empty')).toBe(false); // 0 is not empty
    });

    it('not_empty inverts empty', () => {
      expect(evaluateCondition('a', null, 'not_empty')).toBe(true);
      expect(evaluateCondition('', null, 'not_empty')).toBe(false);
    });
  });

  describe('unknown operator', () => {
    it('falls back to equals', () => {
      expect(evaluateCondition('x', 'x', 'unknown' as any)).toBe(true);
      expect(evaluateCondition('x', 'y', 'unknown' as any)).toBe(false);
    });
  });
});

describe('normalizeRule', () => {
  it('normalizes primitive to { value, operator: equals }', () => {
    expect(normalizeRule('admin')).toEqual({ value: 'admin', operator: 'equals' });
    expect(normalizeRule(5)).toEqual({ value: 5, operator: 'equals' });
    expect(normalizeRule(true)).toEqual({ value: true, operator: 'equals' });
  });

  it('keeps object with operator as-is', () => {
    expect(normalizeRule({ value: 5, operator: 'greater_than' })).toEqual({ value: 5, operator: 'greater_than' });
  });

  it('defaults operator to equals when missing', () => {
    expect(normalizeRule({ value: 'x', operator: undefined as any })).toEqual({ value: 'x', operator: 'equals' });
  });

  it('handles operator-only rules (e.g. not_empty)', () => {
    expect(normalizeRule({ operator: 'not_empty' })).toEqual({ value: undefined, operator: 'not_empty' });
  });

  it('treats array as primitive value', () => {
    const arr = ['a', 'b'];
    expect(normalizeRule(arr)).toEqual({ value: arr, operator: 'equals' });
  });
});
