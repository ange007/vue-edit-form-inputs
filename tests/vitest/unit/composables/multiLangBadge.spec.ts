/**
 * Tests for the multilang badge helpers — `isMultiLangInput` and `languageOf`.
 *
 * The badge is the only sign a field carries languages once a form uses one switch for all of them, so what
 * it must never do is claim a field is translated when it is not. Calls the composable directly (no SFC
 * mount).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

beforeEach(() => {
  resetGlobalEditFormInputs();
});

function api() {
  return useEditFormInputs({ initialData: {}, initialSchema: [] });
}

function input(schema: Record<string, any>, key = 'title') {
  return { schema: { key, ...schema }, getKey: () => key };
}

describe('isMultiLangInput', () => {
  it('is true for the shape the backend sends: options.multi_lang', () => {
    // PHP writes `setOption('multi_lang', true)`, which arrives under options in snake_case.
    expect(api().isMultiLangInput(input({ options: { multi_lang: true } }))).toBe(true);
  });

  it('is true for the camelCase shape a schema may declare directly', () => {
    expect(api().isMultiLangInput(input({ multiLang: true }))).toBe(true);
    expect(api().isMultiLangInput(input({ options: { multiLang: true } }))).toBe(true);
  });

  it('is false for a plain field', () => {
    expect(api().isMultiLangInput(input({ options: { placeholder: 'x' } }, 'identifier'))).toBe(false);
    expect(api().isMultiLangInput(input({}, 'price'))).toBe(false);
  });

  it('is false for anything that is not an input', () => {
    expect(api().isMultiLangInput(null)).toBe(false);
    expect(api().isMultiLangInput({})).toBe(false);
  });
});

describe('isMultiLangInput: the allow-list and the section', () => {
  it('is false for a flag on a type that cannot be translated', () => {
    for (const type of ['color', 'number', 'select', 'date', 'checkbox', 'file']) {
      expect(api().isMultiLangInput(input({ type, options: { multi_lang: true } })), type).toBe(false);
    }
  });

  it('is true for every allowed type, aliases included', () => {
    for (const type of [
      'text',
      'textarea',
      'rich-text',
      'rich_text',
      'editor',
      'url',
      'email',
      'tel',
      'search',
      'tags'
    ]) {
      expect(api().isMultiLangInput(input({ type, options: { multi_lang: true } })), type).toBe(true);
    }
  });

  it('is false below a MultiLangSection', () => {
    const form = useEditFormInputs({ initialData: {}, initialSchema: [], getLangMode: () => 'section' });

    expect(form.isMultiLangInput(input({ options: { multi_lang: true } }))).toBe(false);
  });
});

describe('languageOf, in an ordinary form (each field has its own language)', () => {
  it('is the first language the field offers while it has no choice, whatever the form language is', () => {
    const form = api();
    form.currentLang.value = 'uk';
    expect(form.languageOf(input({ options: { multi_lang: true } }))).toBe('en');
    expect(form.languageOf(input({ options: { multi_lang: true, availableLanguages: ['uk', 'en'] } }))).toBe('uk');
  });

  it('is the field choice once one is made, and the rest of the form is unaffected', () => {
    const form = api();
    const title = input({ options: { multi_lang: true } }, 'title');
    const description = input({ options: { multi_lang: true } }, 'description');

    form.onInputLanguageChange('uk', title);

    expect(form.languageOf(title)).toBe('uk');
    expect(form.languageOf(description)).toBe('en');
  });
});

describe('languageOf, in a multilingual form (one language for all)', () => {
  const multilingual = () => useEditFormInputs({ initialData: {}, initialSchema: [], getLangMode: () => 'form' });

  it('is the form language', () => {
    const form = multilingual();
    form.currentLang.value = 'uk';
    expect(form.languageOf(input({ options: { multi_lang: true } }))).toBe('uk');
  });

  it('a field cannot choose its own: the choice is refused, a stale one is ignored', () => {
    const form = multilingual();
    const title = input({ options: { multi_lang: true } }, 'title');

    form.onInputLanguageChange('uk', title);
    expect(form.inputLanguages.value).toEqual({});
    expect(form.languageOf(title)).toBe('en');

    form.inputLanguages.value = { title: 'uk' };
    expect(form.languageOf(title)).toBe('en');
  });
});
