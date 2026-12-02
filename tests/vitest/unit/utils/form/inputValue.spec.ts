import { describe, it, expect } from 'vitest';
import {
  getInputData,
  normalizeInputEvent,
  isMultiLangValueObject,
  pickLanguageValue,
  isFilledValue,
  languageFor
} from '../../../../../src/utils/form/inputValue';

function makeTranslatable(key: string) {
  return { schema: { key, multiLang: true }, getKey: () => key };
}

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

    expect(
      getInputData(makeInput('title'), 0, {
        isMultiLangMode: false,
        currentLang: 'uk',
        getInputValue: () => value
      })
    ).toBe('привіт');
  });

  it('hands a multiLang field the value of the current language', () => {
    const value = { en: 'a', uk: 'б' };

    expect(
      getInputData(makeInput('title'), 0, {
        isMultiLangMode: true,
        currentLang: 'en',
        getInputValue: () => value
      })
    ).toBe('a');
  });

  it('prefers the per-field language choice in an ordinary form', () => {
    const value = { en: 'a', uk: 'б' };

    expect(
      getInputData(makeTranslatable('title'), 0, {
        langMode: 'field',
        currentLang: 'en',
        inputLanguages: { title: 'uk', other: 'en' },
        getInputValue: () => value
      })
    ).toBe('б');
  });

  it('ignores a per-field choice in a multilingual form: the form language wins', () => {
    const value = { en: 'a', uk: 'б' };

    expect(
      getInputData(makeTranslatable('title'), 0, {
        langMode: 'form',
        currentLang: 'en',
        inputLanguages: { title: 'uk' },
        getInputValue: () => value
      })
    ).toBe('a');
  });

  it('does not split a field of a type outside the allow-list', () => {
    const input = { schema: { key: 'n', type: 'number', multiLang: true }, getKey: () => 'n' };

    expect(getInputData(input, 0, { langMode: 'form', currentLang: 'uk', getInputValue: () => 7 })).toBe(7);
    expect(getInputData(input, 0, { langMode: 'field', currentLang: 'uk', getInputValue: () => 7 })).toBe(7);
  });

  it('keeps the type of the language value (number, array, boolean) and gives undefined for a missing language', () => {
    const at = (value: any, lang: string) =>
      getInputData(makeInput('f'), 0, {
        isMultiLangMode: true,
        currentLang: lang,
        getInputValue: () => value
      });

    expect(at({ en: 5, uk: 7 }, 'uk')).toBe(7);
    expect(at({ en: [1, 2] }, 'en')).toEqual([1, 2]);
    expect(at({ en: false }, 'en')).toBe(false);
    expect(at({ en: 'a' }, 'uk')).toBeUndefined();
  });

  it('returns a value that is not a language map as it is', () => {
    expect(
      getInputData(makeInput('title'), 0, {
        isMultiLangMode: true,
        currentLang: 'en',
        getInputValue: () => 'plain'
      })
    ).toBe('plain');
    expect(
      getInputData(makeInput('tags'), 0, {
        isMultiLangMode: true,
        currentLang: 'en',
        getInputValue: () => ['a', 'b']
      })
    ).toEqual(['a', 'b']);
  });
});

describe('pickLanguageValue / isFilledValue / languageFor', () => {
  it('picks one language and passes a non-map through', () => {
    expect(pickLanguageValue({ en: 1, uk: 2 }, 'uk')).toBe(2);
    expect(pickLanguageValue({ en: 1 }, 'uk')).toBeUndefined();
    expect(pickLanguageValue('x', 'uk')).toBe('x');
    expect(pickLanguageValue(null, 'uk')).toBeNull();
  });

  it('knows what counts as a value', () => {
    for (const filled of ['a', 0, 5, true, false, ['a'], { a: 1 }]) {
      expect(isFilledValue(filled)).toBe(true);
    }

    for (const empty of ['', '  ', null, undefined, [], {}, { a: '' }]) {
      expect(isFilledValue(empty)).toBe(false);
    }
  });

  it('an ordinary form: the field choice, else the schema default, else the first language it offers, else en', () => {
    const schema = { key: 'f', multiLang: true };

    expect(languageFor(schema, 'f', { currentLang: 'de', inputLanguages: { f: 'uk' } })).toBe('uk');
    expect(languageFor({ ...schema, currentLanguage: 'de' }, 'f', { currentLang: 'uk' })).toBe('de');
    expect(languageFor(schema, 'f', { currentLang: 'de', langList: ['uk', 'en'] })).toBe('uk');
    expect(
      languageFor({ ...schema, availableLanguages: ['pl'] }, 'f', { currentLang: 'de', langList: ['uk', 'en'] })
    ).toBe('pl');
    expect(languageFor(schema, 'f', { currentLang: 'de' })).toBe('en');
  });

  it('a multilingual form: the form language, whatever a field chose', () => {
    expect(languageFor({ key: 'f' }, 'f', { langMode: 'form', currentLang: 'de', inputLanguages: { f: 'uk' } })).toBe(
      'de'
    );
    expect(languageFor({ key: 'f' }, 'f', { langMode: 'form', currentLang: '' })).toBe('en');
    expect(
      languageFor({ key: 'f' }, 'f', { isMultiLangMode: true, currentLang: 'de', inputLanguages: { f: 'uk' } })
    ).toBe('de');
  });
});
