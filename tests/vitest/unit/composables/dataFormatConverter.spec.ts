/**
 * Tests for dataFormatConverter — flat ↔ structured conversion utilities.
 */
import { describe, it, expect } from 'vitest';
import {
  convertStructuredToFlatten,
  convertFlattenToStructured,
  convertDataFormat,
  convertBetweenModes,
  isFlattenFormat,
  isMultiLangObject
} from '../../../../src/utils/dataFormatConverter';

describe('isMultiLangObject', () => {
  it('detects multilang object with en/uk/ru', () => {
    expect(isMultiLangObject({ en: 'Hello', uk: 'Привіт' })).toBe(true);
  });
  it('returns false for plain object', () => {
    expect(isMultiLangObject({ name: 'John' })).toBe(false);
  });
  it('returns false for null/undefined/array', () => {
    expect(isMultiLangObject(null)).toBe(false);
    expect(isMultiLangObject(undefined)).toBe(false);
    expect(isMultiLangObject([])).toBe(false);
  });
});

describe('convertStructuredToFlatten', () => {
  it('keeps already-flat data unchanged', () => {
    const flat = { name: 'John', age: 30 };
    expect(convertStructuredToFlatten(flat)).toEqual({ name: 'John', age: 30 });
  });

  it('flattens nested objects with dot notation', () => {
    const structured = { user: { name: 'John', age: 30 } };
    expect(convertStructuredToFlatten(structured)).toEqual({
      'user.name': 'John',
      'user.age': 30
    });
  });

  it('flattens deeply nested objects', () => {
    const deep = { a: { b: { c: 1 } } };
    expect(convertStructuredToFlatten(deep)).toEqual({ 'a.b.c': 1 });
  });

  it('preserves multilang objects as-is', () => {
    const data = { title: { en: 'Hello', uk: 'Привіт' } };
    expect(convertStructuredToFlatten(data)).toEqual({ title: { en: 'Hello', uk: 'Привіт' } });
  });

  it('preserves arrays', () => {
    const data = { items: [{ a: 1 }, { a: 2 }] };
    expect(convertStructuredToFlatten(data)).toEqual({ items: [{ a: 1 }, { a: 2 }] });
  });

  it('useClearKey strips prefix', () => {
    const structured = { user: { name: 'John' } };
    expect(convertStructuredToFlatten(structured, { useClearKey: true })).toEqual({ name: 'John' });
  });
});

describe('convertFlattenToStructured', () => {
  it('keeps simple keys at root', () => {
    const flat = { name: 'John', age: 30 };
    expect(convertFlattenToStructured(flat)).toEqual({ name: 'John', age: 30 });
  });

  it('builds nested objects from dot notation', () => {
    const flat = { 'user.name': 'John', 'user.age': 30 };
    expect(convertFlattenToStructured(flat)).toEqual({ user: { name: 'John', age: 30 } });
  });

  it('handles deeply nested keys', () => {
    expect(convertFlattenToStructured({ 'a.b.c': 1 })).toEqual({ a: { b: { c: 1 } } });
  });

  it('useClearKey keeps dotted keys flat', () => {
    expect(convertFlattenToStructured({ 'user.name': 'X' }, { useClearKey: true })).toEqual({ 'user.name': 'X' });
  });

  it('handles empty/null input', () => {
    expect(convertFlattenToStructured({})).toEqual({});
    expect(convertFlattenToStructured(null as any)).toEqual({});
  });
});

describe('convertDataFormat', () => {
  it('flatten target', () => {
    expect(convertDataFormat({ a: { b: 1 } }, 'flatten')).toEqual({ 'a.b': 1 });
  });
  it('structured target', () => {
    expect(convertDataFormat({ 'a.b': 1 }, 'structured')).toEqual({ a: { b: 1 } });
  });
  it('returns original on unknown target', () => {
    const d = { x: 1 };
    expect(convertDataFormat(d, 'unknown' as any)).toEqual(d);
  });
});

describe('isFlattenFormat', () => {
  it('detects flat format with dot keys', () => {
    expect(isFlattenFormat({ 'user.name': 'X' })).toBe(true);
  });
  it('returns false for structured nested', () => {
    expect(isFlattenFormat({ user: { name: 'X' } })).toBe(false);
  });
  it('returns false for empty object', () => {
    expect(isFlattenFormat({})).toBe(false);
  });
  it('skips multilang keys (not dots)', () => {
    expect(isFlattenFormat({ title: { en: 'A', uk: 'Б' } })).toBe(false);
  });
});

describe('convertBetweenModes', () => {
  it('structured → structured: no change', () => {
    const data = { user: { name: 'X' } };
    expect(
      convertBetweenModes(data, { isFlatten: false, useClearKey: false }, { isFlatten: false, useClearKey: false })
    ).toEqual({ user: { name: 'X' } });
  });

  it('structured → flatten: nests dot keys', () => {
    const result = convertBetweenModes(
      { user: { name: 'John' } },
      { isFlatten: false, useClearKey: false },
      { isFlatten: true, useClearKey: false }
    );
    expect(result).toEqual({ 'user.name': 'John' });
  });

  it('flatten → structured: builds nested', () => {
    const result = convertBetweenModes(
      { 'user.name': 'John' },
      { isFlatten: true, useClearKey: false },
      { isFlatten: false, useClearKey: false }
    );
    expect(result).toEqual({ user: { name: 'John' } });
  });

  it('flatten → flatten with useClearKey change: roundtrips', () => {
    const result = convertBetweenModes(
      { 'user.name': 'John' },
      { isFlatten: true, useClearKey: false },
      { isFlatten: true, useClearKey: true }
    );
    expect(result).toEqual({ name: 'John' });
  });

  it('preserves multilang objects across conversions', () => {
    const data = { title: { en: 'Hi', uk: 'Привіт' } };
    expect(
      convertBetweenModes(data, { isFlatten: false, useClearKey: false }, { isFlatten: true, useClearKey: false })
    ).toEqual(data);
  });

  it('preserves arrays across conversions', () => {
    const data = { items: [{ _key: 'a' }, { _key: 'b' }] };
    expect(
      convertBetweenModes(data, { isFlatten: false, useClearKey: false }, { isFlatten: true, useClearKey: false })
    ).toEqual(data);
  });

  it('round-trip structured → flatten → structured preserves data', () => {
    const original = { user: { profile: { name: 'John', age: 30 } }, top: 'level' };
    const flat = convertBetweenModes(
      original,
      { isFlatten: false, useClearKey: false },
      { isFlatten: true, useClearKey: false }
    );
    const back = convertBetweenModes(
      flat,
      { isFlatten: true, useClearKey: false },
      { isFlatten: false, useClearKey: false }
    );
    expect(back).toEqual(original);
  });

  it('flat-only data unchanged when toggling structured/flatten (no nested keys)', () => {
    // When data has only top-level scalars, switching between structured/flatten is a no-op visually
    const flatScalars = { firstName: 'John', age: 30, items: [] };
    const result = convertBetweenModes(
      flatScalars,
      { isFlatten: false, useClearKey: false },
      { isFlatten: true, useClearKey: false }
    );
    expect(result).toEqual(flatScalars);
  });
});
