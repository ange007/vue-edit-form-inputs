/**
 * Lang selector dedup (#4 Lang selector duplication fix).
 *
 * Verifies:
 *  - When EditFormInputs receives `isMultiLang=true`, top-level selector renders.
 *  - getInputPropsWithDynamic forces `languageSelectorPosition='none'` on child inputs
 *    so they hide their own per-input selectors.
 *  - When `isMultiLang=false`, child inputs keep schema's selector position
 *    (default 'append') — backward compat.
 *  - Reactive currentLanguage propagates from composable to inputProps.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const stubs = {
  TextInput: {
    name: 'TextInputStub',
    props: ['languageSelectorPosition', 'currentLanguage', 'multiLang'],
    template:
      '<div class="ti-stub" :data-pos="languageSelectorPosition" :data-lang="currentLanguage" :data-multi="multiLang ? \'1\' : \'0\'" />'
  }
};

describe('Lang selector dedup', () => {
  it('renders top-level selector when isMultiLang=true', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: { en: 'Hi', uk: 'Привіт' } },
        schema: [{ key: 'name', type: 'text', label: 'Name', multiLang: true }],
        isMultiLang: true,
        langList: [
          { value: 'en', text: 'EN' },
          { value: 'uk', text: 'UK' }
        ]
      },
      global: { stubs }
    });
    await w.vm.$nextTick();
    expect(w.find('select').exists()).toBe(true);
  });

  it('forces languageSelectorPosition=none on children when isMultiLang=true', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: { en: 'X' } },
        schema: [{ key: 'name', type: 'text', label: 'Name', multiLang: true }],
        isMultiLang: true,
        langList: [{ value: 'en', text: 'EN' }]
      },
      global: { stubs }
    });
    await w.vm.$nextTick();
    const stub = w.find('.ti-stub');
    expect(stub.exists()).toBe(true);
    expect(stub.attributes('data-pos')).toBe('none');
  });

  it('keeps schema-default position when isMultiLang=false', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: 'plain' },
        schema: [{ key: 'name', type: 'text', label: 'Name' }],
        isMultiLang: false
      },
      global: { stubs }
    });
    await w.vm.$nextTick();
    const stub = w.find('.ti-stub');
    // No global selector — child sees its schema default (undefined → adapter default 'append')
    expect(stub.attributes('data-pos')).not.toBe('none');
  });

  it('hides top-level selector when isMultiLang=false', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: 'x' },
        schema: [{ key: 'name', type: 'text', label: 'Name' }],
        isMultiLang: false
      },
      global: { stubs }
    });
    await w.vm.$nextTick();
    expect(w.find('select').exists()).toBe(false);
  });

  it('currentLanguage prop propagates to children reactively', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: { en: 'a', uk: 'b' } },
        schema: [{ key: 'name', type: 'text', label: 'Name', multiLang: true }],
        isMultiLang: true,
        langList: [
          { value: 'en', text: 'EN' },
          { value: 'uk', text: 'UK' }
        ]
      },
      global: { stubs }
    });
    await w.vm.$nextTick();
    expect(w.find('.ti-stub').attributes('data-lang')).toBe('en');

    // Change global lang via composable
    w.vm.onLanguageChange('uk');
    await w.vm.$nextTick();
    expect(w.find('.ti-stub').attributes('data-lang')).toBe('uk');
  });

  it('options.isMultiLang also triggers dedup', async () => {
    const w = mount(EditFormInputs, {
      props: {
        modelValue: { name: { en: 'x' } },
        schema: [{ key: 'name', type: 'text', label: 'Name', multiLang: true }],
        options: { isMultiLang: true },
        langList: [{ value: 'en', text: 'EN' }]
      },
      global: { stubs }
    });
    await w.vm.$nextTick();
    expect(w.find('.ti-stub').attributes('data-pos')).toBe('none');
  });
});
