import { describe, it, expect } from 'vitest';
import { DEFAULT_LANGUAGES, defaultLanguages } from '../../../../src/utils/defaultLanguages';
import { getInputProps } from '../../../../src/utils/form/inputProps';

describe('defaultLanguages', () => {
  it('exports DEFAULT_LANGUAGES ["en","uk"]', () => {
    expect(DEFAULT_LANGUAGES).toEqual(['en', 'uk']);
  });

  it('returns langList when given one', () => {
    expect(defaultLanguages(['en', 'uk', 'ru'])).toEqual(['en', 'uk', 'ru']);
  });

  it('returns DEFAULT_LANGUAGES when no langList given', () => {
    expect(defaultLanguages()).toEqual(['en', 'uk']);
    expect(defaultLanguages(undefined)).toEqual(['en', 'uk']);
  });
});

describe('getInputProps — availableLanguages fallback', () => {
  const baseCtx = { isMultiLangMode: true, currentLang: 'en', inputLanguages: {} };

  it('uses schema.availableLanguages when present', () => {
    const p = getInputProps(
      { schema: { type: 'text', key: 'title', multiLang: true, availableLanguages: ['en', 'de'] } },
      { ...baseCtx, langList: ['en', 'uk', 'ru'] }
    );
    expect(p.availableLanguages).toEqual(['en', 'de']);
  });

  it('falls back to form langList when schema has no availableLanguages', () => {
    const p = getInputProps(
      { schema: { type: 'text', key: 'title', multiLang: true } },
      { ...baseCtx, langList: ['en', 'uk', 'ru'] }
    );
    expect(p.availableLanguages).toEqual(['en', 'uk', 'ru']);
  });

  it('falls back to DEFAULT_LANGUAGES when neither schema nor langList', () => {
    const p = getInputProps({ schema: { type: 'text', key: 'title', multiLang: true } }, baseCtx);
    expect(p.availableLanguages).toEqual(['en', 'uk']);
  });
});
