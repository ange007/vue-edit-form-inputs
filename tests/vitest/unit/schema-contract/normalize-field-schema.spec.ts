import { describe, it, expect } from 'vitest';
import { normalizeFieldSchema } from '../../../../src/schema/contract';

const CHOICES = [
  { value: 'a', label: 'One' },
  { value: 'b', label: 'Two' }
];

describe('normalizeFieldSchema', () => {
  it('items wins when both are an array', () => {
    const out = normalizeFieldSchema({ type: 'select', key: 's', items: [{ value: 1 }], options: CHOICES });

    expect(out.items).toEqual([{ value: 1 }]);
  });

  it('snake_case at the top level is the same key (PHP: search_url)', () => {
    const out = normalizeFieldSchema({ type: 'select', key: 's', search_url: '/api/s' });

    expect(out.options).toEqual({ searchUrl: '/api/s' });
  });

  it('attributes is props under its other name', () => {
    expect(normalizeFieldSchema({ type: 'text', key: 't', attributes: { 'data-x': '1' } }).props).toEqual({
      'data-x': '1'
    });
  });

  it('returns the same object when there is nothing to do, and never mutates', () => {
    const plain = { type: 'text', key: 't', label: 'T' };
    const input = { type: 'number', key: 'n', min: 1 };
    const copy = JSON.stringify(input);

    expect(normalizeFieldSchema(plain)).toBe(plain);
    expect(normalizeFieldSchema(input)).not.toBe(input);
    expect(JSON.stringify(input)).toBe(copy);
  });

  it('is idempotent', () => {
    const once = normalizeFieldSchema({ type: 'select', key: 's', options: CHOICES, searchable: true });
    const twice = normalizeFieldSchema(once);

    expect(twice).toEqual(once);
    expect(once.items).toEqual(CHOICES);
    expect(once.options).toEqual({ searchable: true });
  });

  it('ignores a key the type does not declare', () => {
    const out = normalizeFieldSchema({ type: 'text', key: 't', min: 3 });

    expect(out.options).toBeUndefined();
  });
});
