/**
 * UX-4: `min`, `max` and `between` count the items of an array (Laravel semantics), and a list's
 * `options.minItems` / `options.maxItems` become `min:N` / `max:N` unless the schema has its own.
 */
import { describe, it, expect } from 'vitest';
import { createValidationEngine } from '../../../../src/core/ValidationEngine';
import { SchemaParser } from '../../../../src/core/SchemaParser';

const engine = createValidationEngine();
const run = (value: any, rules: any) => engine.validateValue(value, rules);
const parser = () =>
  new SchemaParser({ language: 'en', isMultiLang: false, strictMode: false, allowUnknownTypes: true });

describe('size rules on arrays', () => {
  it('min:2 fails for one item, passes for two, and fails for an empty list', async () => {
    expect((await run([{ a: 1 }], 'array|min:2')).valid).toBe(false);
    expect((await run([{ a: 1 }, { a: 2 }], 'array|min:2')).valid).toBe(true);
    expect((await run([], 'array|min:2')).valid).toBe(false);
  });

  it('max:2 fails for three items', async () => {
    expect((await run([1, 2, 3], 'array|max:2')).valid).toBe(false);
    expect((await run([1, 2], 'array|max:2')).valid).toBe(true);
    expect((await run([], 'array|max:2')).valid).toBe(true);
  });

  it('between (1, 2) counts items; a comma-joined string is split into separate rules by the parser, so pass an object rule', async () => {
    expect((await run([], [{ name: 'between', params: ['1', '2'] }])).valid).toBe(false);
    expect((await run([1], [{ name: 'between', params: ['1', '2'] }])).valid).toBe(true);
    expect((await run([1, 2, 3], [{ name: 'between', params: ['1', '2'] }])).valid).toBe(false);
  });

  it('an absent value (null/undefined) is still skipped, as before', async () => {
    expect((await run(undefined, 'min:2')).valid).toBe(true);
    expect((await run(null, 'array|min:2')).valid).toBe(true);
  });

  it('array: a non-list fails, an absent value is left to required', async () => {
    expect((await run('x', 'array')).valid).toBe(false);
    expect((await run([], 'array')).valid).toBe(true);
    expect((await run(undefined, 'array')).valid).toBe(true);
  });
});

describe('list options.minItems / maxItems -> min / max rules', () => {
  const rulesOf = (schema: any) =>
    parser()
      .parse([schema] as any)
      .inputs[0].getValidationRules()
      .map((r: any) => [r.name, ...(r.params || [])]);

  it('adds min:N and max:N for a list', () => {
    expect(rulesOf({ type: 'list', key: 'rows', inputs: [], options: { minItems: 2, maxItems: 5 } })).toEqual([
      ['min', '2'],
      ['max', '5']
    ]);
  });

  it('keeps an explicit min/max rule of the schema', () => {
    expect(rulesOf({ type: 'list', key: 'rows', inputs: [], rules: 'array|min:3', options: { minItems: 2 } })).toEqual([
      ['array'],
      ['min', '3']
    ]);
  });

  it('ignores 0 and other structure types', () => {
    expect(rulesOf({ type: 'list', key: 'rows', inputs: [], options: { minItems: 0 } })).toEqual([]);
    expect(rulesOf({ type: 'section', key: 's', inputs: [], options: { minItems: 2 } })).toEqual([]);
  });
});
