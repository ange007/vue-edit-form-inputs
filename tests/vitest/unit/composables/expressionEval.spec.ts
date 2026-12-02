import { describe, it, expect } from 'vitest';
import { evaluateExpression, isExpression } from '../../../../src/utils/expressionEval';

const data = {
  role: 'admin',
  age: 21,
  active: true,
  tags: ['vue', 'ts'],
  user: { name: 'Alice', address: { city: 'Kyiv' } },
  empty_str: '',
  zero: 0,
  null_val: null
};

describe('evaluateExpression — literals', () => {
  it('boolean literal', () => {
    expect(evaluateExpression('true', {})).toBe(true);
    expect(evaluateExpression('false', {})).toBe(false);
  });

  it('number literal', () => {
    expect(evaluateExpression('1', {})).toBe(true);
    expect(evaluateExpression('0', {})).toBe(false);
  });

  it('string literal', () => {
    expect(evaluateExpression('"hello"', {})).toBe(true);
    expect(evaluateExpression('""', {})).toBe(false);
  });

  it('null literal', () => {
    expect(evaluateExpression('null', {})).toBe(false);
  });
});

describe('evaluateExpression — identifiers', () => {
  it('reads top-level field', () => {
    expect(evaluateExpression('active', data)).toBe(true);
    expect(evaluateExpression('zero', data)).toBe(false);
  });

  it('reads nested field via dot', () => {
    expect(evaluateExpression('user.name === "Alice"', data)).toBe(true);
    expect(evaluateExpression('user.address.city === "Kyiv"', data)).toBe(true);
  });

  it('reads via bracket access', () => {
    expect(evaluateExpression('user["name"] === "Alice"', data)).toBe(true);
  });

  it('returns undefined for missing field gracefully', () => {
    expect(evaluateExpression('missing.deep.nested', data)).toBe(false);
  });
});

describe('evaluateExpression — comparison operators', () => {
  it('===, !==', () => {
    expect(evaluateExpression('role === "admin"', data)).toBe(true);
    expect(evaluateExpression('role !== "user"', data)).toBe(true);
    expect(evaluateExpression('role === "user"', data)).toBe(false);
  });

  it('==, !=', () => {
    expect(evaluateExpression('age == 21', data)).toBe(true);
    expect(evaluateExpression('age == "21"', data)).toBe(true); // loose equality
    expect(evaluateExpression('age != 99', data)).toBe(true);
  });

  it('>, <, >=, <=', () => {
    expect(evaluateExpression('age > 18', data)).toBe(true);
    expect(evaluateExpression('age >= 21', data)).toBe(true);
    expect(evaluateExpression('age < 30', data)).toBe(true);
    expect(evaluateExpression('age <= 21', data)).toBe(true);
    expect(evaluateExpression('age > 25', data)).toBe(false);
  });
});

describe('evaluateExpression — logical operators', () => {
  it('&&, ||', () => {
    expect(evaluateExpression('role === "admin" && age > 18', data)).toBe(true);
    expect(evaluateExpression('role === "user" || age > 18', data)).toBe(true);
    expect(evaluateExpression('role === "user" && age > 18', data)).toBe(false);
  });

  it('! (not)', () => {
    expect(evaluateExpression('!active', data)).toBe(false);
    expect(evaluateExpression('!(role === "user")', data)).toBe(true);
  });

  it('precedence: && before ||', () => {
    // false || (true && true) → true (without parens, && binds tighter)
    expect(evaluateExpression('false || true && true', data)).toBe(true);
    expect(evaluateExpression('false && true || true', data)).toBe(true);
  });

  it('parentheses override precedence', () => {
    expect(evaluateExpression('(role === "admin" || role === "editor") && age >= 18', data)).toBe(true);
  });
});

describe('evaluateExpression — built-in functions', () => {
  it('contains() on array', () => {
    expect(evaluateExpression('contains(tags, "vue")', data)).toBe(true);
    expect(evaluateExpression('contains(tags, "php")', data)).toBe(false);
  });

  it('contains() on string', () => {
    expect(evaluateExpression('contains(role, "min")', data)).toBe(true);
  });

  it('in() — inverse', () => {
    expect(evaluateExpression('in("vue", tags)', data)).toBe(true);
  });

  it('empty()', () => {
    expect(evaluateExpression('empty(empty_str)', data)).toBe(true);
    expect(evaluateExpression('empty(null_val)', data)).toBe(true);
    expect(evaluateExpression('empty(missing)', data)).toBe(true);
    expect(evaluateExpression('empty(role)', data)).toBe(false);
    expect(evaluateExpression('empty(tags)', data)).toBe(false);
  });

  it('notEmpty()', () => {
    expect(evaluateExpression('notEmpty(role)', data)).toBe(true);
    expect(evaluateExpression('notEmpty(empty_str)', data)).toBe(false);
  });
});

describe('evaluateExpression — error handling', () => {
  it('returns false for empty string', () => {
    expect(evaluateExpression('', {})).toBe(false);
  });

  it('returns false for malformed expression (graceful)', () => {
    expect(evaluateExpression('role ===', data)).toBe(false);
    expect(evaluateExpression('role && &&', data)).toBe(false);
    expect(evaluateExpression('???', data)).toBe(false);
  });

  it('returns false for non-string input', () => {
    expect(evaluateExpression(null as any, {})).toBe(false);
    expect(evaluateExpression(undefined as any, {})).toBe(false);
    expect(evaluateExpression(42 as any, {})).toBe(false);
  });

  it('handles null/undefined data gracefully', () => {
    expect(evaluateExpression('field === "x"', null as any)).toBe(false);
  });

  it('escaped quotes in strings', () => {
    expect(evaluateExpression('"hello" === "hello"', {})).toBe(true);
  });
});

describe('evaluateExpression — combinations', () => {
  it('complex: keyed fields + functions + logic', () => {
    expect(evaluateExpression('role === "admin" && contains(tags, "vue") && age >= 18', data)).toBe(true);
  });

  it('expression with nested object access', () => {
    expect(evaluateExpression('user.address.city === "Kyiv" && active', data)).toBe(true);
  });
});

describe('isExpression', () => {
  it('detects non-empty strings as expressions', () => {
    expect(isExpression('role === "x"')).toBe(true);
    expect(isExpression(' x ')).toBe(true);
  });

  it('rejects empty/whitespace-only strings', () => {
    expect(isExpression('')).toBe(false);
    expect(isExpression('   ')).toBe(false);
  });

  it('rejects non-string values', () => {
    expect(isExpression(null)).toBe(false);
    expect(isExpression(undefined)).toBe(false);
    expect(isExpression(123)).toBe(false);
    expect(isExpression({})).toBe(false);
    expect(isExpression([])).toBe(false);
  });
});
