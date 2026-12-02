/**
 * efi-i18n-hardcoded-strings-and-langs stage 7: the language list gets one owner.
 *
 * Verifies that the two places a form reads its default availableLanguages
 * (the useMultiLang composable and the text input's prop default) both derive
 * from DEFAULT_LANGUAGES in src/utils/defaultLanguages.ts instead of a
 * duplicated ['en', 'uk'] literal.
 */
import { describe, it, expect, vi } from 'vitest';

// Stub the single source of truth so the default visibly carries an extra
// language: if a consumer still hard-codes ['en', 'uk'], 'ru' never appears.
vi.mock('../../../../src/utils/defaultLanguages', () => ({
  DEFAULT_LANGUAGES: ['en', 'uk', 'ru'],
  defaultLanguages: (langList?: string[]) => langList ?? ['en', 'uk', 'ru']
}));

import { useMultiLang } from '../../../../src/composables/useMultiLang';

describe('useMultiLang — availableLanguages default', () => {
  it('languageOptions come from DEFAULT_LANGUAGES when no availableLanguages is passed', () => {
    const m = useMultiLang({
      modelValue: '',
      multiLang: true,
      currentLanguage: 'en'
    });

    expect(m.languageOptions.value).toEqual([
      { value: 'en', text: 'EN' },
      { value: 'uk', text: 'UK' },
      { value: 'ru', text: 'RU' }
    ]);
  });

  it('keeps an explicit availableLanguages list as-is', () => {
    const m = useMultiLang({
      modelValue: '',
      multiLang: true,
      currentLanguage: 'en',
      availableLanguages: ['de', 'fr']
    });

    expect(m.languageOptions.value).toEqual([
      { value: 'de', text: 'DE' },
      { value: 'fr', text: 'FR' }
    ]);
  });
});

describe('text input — availableLanguages prop default', () => {
  it('defaults to a copy of DEFAULT_LANGUAGES', async () => {
    const { mount } = await import('@vue/test-utils');
    const { default: TextInput } = await import('../../../../src/components/inputs/text/index.vue');

    const wrapper: any = mount(TextInput as any, {
      props: { modelValue: '', multiLang: true, currentLanguage: 'en' }
    });

    expect(wrapper.props('availableLanguages')).toEqual(['en', 'uk', 'ru']);
  });

  it('keeps an explicitly passed list untouched', async () => {
    const { mount } = await import('@vue/test-utils');
    const { default: TextInput } = await import('../../../../src/components/inputs/text/index.vue');

    const wrapper: any = mount(TextInput as any, {
      props: {
        modelValue: '',
        multiLang: true,
        currentLanguage: 'en',
        availableLanguages: ['de']
      }
    });

    expect(wrapper.props('availableLanguages')).toEqual(['de']);
  });

  it('defaults to a fresh array, not the shared constant', async () => {
    const { default: TextInput } = await import('../../../../src/components/inputs/text/index.vue');

    const def = (TextInput as any).props.availableLanguages;
    const first: string[] = def.default();
    first.push('xx');
    const second: string[] = def.default();

    expect(second).toEqual(['en', 'uk', 'ru']);
    expect(def.default()).toEqual(['en', 'uk', 'ru']);
  });
});
