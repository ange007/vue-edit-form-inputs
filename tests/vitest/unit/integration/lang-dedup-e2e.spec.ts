/**
 * E2E lang dedup chain (no stubs).
 *
 * Mounts real EditFormInputs → real TextInput → real adapter.
 * Verifies:
 *  - Global selector renders, per-input selector hidden (force 'none').
 *  - Switching global lang → adapter translatedValue updates reactively.
 *  - Typing in adapter under uk lang → emits multi-lang object preserving en.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

describe('Lang dedup E2E (real adapter chain)', () => {
  it('global selector reactively switches translatedValue inside real TextInput adapter', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: { en: 'Hello', uk: 'Привіт' } },
        schema: [{ key: 'name', type: 'text', label: 'Name', multiLang: true }],
        uiAdapter: 'native',
        isMultiLang: true,
        langList: [
          { value: 'en', text: 'EN' },
          { value: 'uk', text: 'UK' }
        ]
      }
    });
    await flushPromises();
    await w.vm.$nextTick();

    const globalSel = w.find('select.efi-lang-selector-top');
    expect(globalSel.exists()).toBe(true);

    // Find rendered native input inside adapter
    const inputEl = w.find('input.efi-control');
    expect(inputEl.exists()).toBe(true);
    expect((inputEl.element as HTMLInputElement).value).toBe('Hello');

    // Per-input selector must NOT render (forced 'none').
    // Global LanguageSelector renders once; nested adapter selectors must be 0.
    const allLangSelectors = w.findAll('select.efi-language-selector');
    expect(allLangSelectors.length).toBe(1);

    // Switch global lang
    await globalSel.setValue('uk');
    await flushPromises();
    await w.vm.$nextTick();
    await w.vm.$nextTick();

    expect((w.find('input.efi-control').element as HTMLInputElement).value).toBe('Привіт');
  });

  it('typing under uk preserves en value', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: { en: 'Hello', uk: '' } },
        schema: [{ key: 'name', type: 'text', label: 'Name', multiLang: true }],
        uiAdapter: 'native',
        isMultiLang: true,
        langList: [
          { value: 'en', text: 'EN' },
          { value: 'uk', text: 'UK' }
        ]
      }
    });
    await flushPromises();
    await w.vm.$nextTick();

    const globalSel = w.find('select.efi-lang-selector-top');
    await globalSel.setValue('uk');
    await flushPromises();
    await w.vm.$nextTick();

    const inputEl = w.find('input.efi-control');
    await inputEl.setValue('Привіт UK');
    await flushPromises();
    await w.vm.$nextTick();

    const updates = w.emitted('update:modelValue') || w.emitted('input') || w.emitted('update:data');
    expect(updates).toBeTruthy();
    const last = updates![updates!.length - 1][0] as Record<string, any>;
    expect(last.name).toEqual({ en: 'Hello', uk: 'Привіт UK' });
  });
});
