import { describe, it, expect } from 'vitest';
import {
  getInputData, normalizeInputEvent, isMultiLangValueObject
} from '../../../../../src/composables/internal/inputValue';

function makeInput(key: string, defaultValue?: any) {
  return {
    schema: { key },
    getKey: () => key,
    getValue: defaultValue !== undefined ? () => defaultValue : undefined
  };
}

describe('normalizeInputEvent', () => {
  it('unwraps native event target.value', () => {
    expect(normalizeInputEvent({ target: { value: 'abc' } })).toBe('abc');
  });

  it('unwraps CustomEvent detail', () => {
    expect(normalizeInputEvent({ detail: 42 })).toBe(42);
  });

  it('passes through raw value untouched', () => {
    expect(normalizeInputEvent('raw')).toBe('raw');
    expect(normalizeInputEvent(0)).toBe(0);
    expect(normalizeInputEvent({ x: 1 })).toEqual({ x: 1 });
  });
});

describe('isMultiLangValueObject', () => {
  it('returns false when multiLang disabled', () => {
    expect(isMultiLangValueObject({ en: 'a' }, false)).toBe(false);
  });

  it('detects language-keyed object under multiLang', () => {
    expect(isMultiLangValueObject({ en: 'a', uk: 'b' }, true)).toBe(true);
    expect(isMultiLangValueObject({ en: 'a' }, true)).toBe(true);
  });

  it('ignores DOM event shapes', () => {
    expect(isMultiLangValueObject({ target: {} }, true)).toBe(false);
    expect(isMultiLangValueObject({ detail: 1 }, true)).toBe(false);
  });

  it('returns false for non-language object', () => {
    expect(isMultiLangValueObject({ foo: 1 }, true)).toBe(false);
  });
});

describe('getInputData', () => {
  const ctx = (data: Record<string, any>) => ({
    isMultiLangMode: false,
    currentLang: 'en',
    getInputValue: (k: string) => data[k]
  });

  it('returns stored value from ctx.getInputValue', () => {
    expect(getInputData(makeInput('title'), 0, ctx({ title: 'x' }))).toBe('x');
  });

  it('falls back to schema default (input.getValue()) when store empty', () => {
    expect(getInputData(makeInput('t', 'DEFAULT'), 0, ctx({}))).toBe('DEFAULT');
  });

  it('picks language-specific value from language-keyed object in non-multilang mode', () => {
    const value = { en: 'hello', uk: 'привіт' };

    expect(getInputData(makeInput('title'), 0, {
      isMultiLangMode: false, currentLang: 'uk',
      getInputValue: () => value
    })).toBe('привіт');
  });

  it('returns full object under multiLang mode', () => {
    const value = { en: 'a', uk: 'б' };

    expect(getInputData(makeInput('title'), 0, {
      isMultiLangMode: true, currentLang: 'en',
      getInputValue: () => value
    })).toEqual(value);
  });
});
