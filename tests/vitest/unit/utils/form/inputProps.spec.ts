import { describe, it, expect } from 'vitest';
import { getInputProps, toCamelCase } from '../../../../../src/utils/form/inputProps';

const defaultCtx = { isMultiLangMode: false, currentLang: 'en', inputLanguages: {} };

function makeInput(schema: any) {
  return { schema };
}

describe('toCamelCase', () => {
  it('converts snake_case to camelCase', () => {
    expect(toCamelCase('data_urls')).toBe('dataUrls');
    expect(toCamelCase('upload_url')).toBe('uploadUrl');
    expect(toCamelCase('single')).toBe('single');
  });
});

describe('getInputProps — module-level', () => {
  it('returns empty object for empty inputs', () => {
    expect(getInputProps(null, defaultCtx)).toEqual({});
    expect(getInputProps({}, defaultCtx)).toEqual({});
  });

  it('spreads universal top-level keys as props', () => {
    const p = getInputProps(
      makeInput({
        type: 'text',
        placeholder: 'p',
        disabled: true,
        required: true
      }),
      defaultCtx
    );

    expect(p.type).toBe('text');
    expect(p.placeholder).toBe('p');
    expect(p.disabled).toBe(true);
    expect(p.required).toBe(true);
  });

  it('includes clearable/multiple (regression: prev dropped so Select rendered native)', () => {
    const p = getInputProps(
      makeInput({
        type: 'select',
        clearable: true,
        multiple: true,
        searchable: true
      }),
      defaultCtx
    );

    expect(p.clearable).toBe(true);
    expect(p.multiple).toBe(true);
    expect(p.searchable).toBeUndefined();
  });

  it('maps data_urls to dataUrls camelCase (regression: dependent load silently broken)', () => {
    const p = getInputProps(makeInput({ type: 'select', data_urls: '/api/x' }), defaultCtx);

    expect(p.dataUrls).toBe('/api/x');
  });

  it('unwraps options.* as camelCased props', () => {
    const p = getInputProps(
      makeInput({
        type: 'code',
        options: { can_select_language: false, height: 300 }
      }),
      defaultCtx
    );

    expect(p.canSelectLanguage).toBe(false);
    expect(p.height).toBe(300);
    expect(p.options).toBeUndefined();
  });

  it('passes schema.props through as htmlAttrs (not spread)', () => {
    const p = getInputProps(
      makeInput({
        type: 'text',
        props: { 'data-test': 'x', tabindex: 0 }
      }),
      defaultCtx
    );

    expect(p.htmlAttrs).toEqual({ 'data-test': 'x', tabindex: 0 });
    expect(p['data-test']).toBeUndefined();
  });

  it('top-level universal wins over options.*', () => {
    const p = getInputProps(
      makeInput({
        type: 'text',
        placeholder: 'top',
        options: { placeholder: 'nested' }
      }),
      defaultCtx
    );

    expect(p.placeholder).toBe('top');
  });

  it('propagates currentLanguage from ctx when multiLang mode active', () => {
    const p = getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true }), {
      isMultiLangMode: true,
      currentLang: 'uk',
      inputLanguages: {}
    });

    expect(p.currentLanguage).toBe('uk');
  });

  it('respects the per-field language choice in an ordinary form', () => {
    const p = getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true }), {
      langMode: 'field',
      currentLang: 'en',
      inputLanguages: { title: 'de' }
    });

    expect(p.currentLanguage).toBe('de');
  });

  it('an ordinary form starts a field on the first language it offers, not on the form language', () => {
    const ctx = { langMode: 'field' as const, currentLang: 'uk', inputLanguages: {} };

    expect(getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true }), ctx).currentLanguage).toBe('en');
    expect(
      getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true }), { ...ctx, langList: ['de', 'en'] })
        .currentLanguage
    ).toBe('de');
    expect(
      getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true, availableLanguages: ['uk', 'en'] }), ctx)
        .currentLanguage
    ).toBe('uk');
    expect(
      getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true, availableLanguages: ['uk', 'en'] }), ctx)
        .availableLanguages
    ).toEqual(['uk', 'en']);
  });

  it('a multilingual form ignores a per-field choice: the field is on the form language', () => {
    const p = getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true }), {
      langMode: 'form',
      currentLang: 'uk',
      inputLanguages: { title: 'de' }
    });

    expect(p.currentLanguage).toBe('uk');
  });

  it('a field of a type outside the allow-list gets no languages, whatever the flag says', () => {
    for (const mode of ['field', 'form'] as const) {
      const p = getInputProps(makeInput({ type: 'number', key: 'n', multiLang: true, options: { multi_lang: true } }), {
        langMode: mode,
        currentLang: 'uk',
        inputLanguages: {}
      });

      expect(p.availableLanguages).toBeUndefined();
      expect(p.currentLanguage).toBeUndefined();
    }
  });

  it('a field below a MultiLangSection gets no languages: the section chooses', () => {
    const p = getInputProps(makeInput({ type: 'text', key: 'title', multiLang: true }), {
      langMode: 'section',
      currentLang: 'uk',
      inputLanguages: {}
    });

    expect(p.availableLanguages).toBeUndefined();
  });
});
