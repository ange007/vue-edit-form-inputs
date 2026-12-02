/**
 * Lang selector duplication fix — top selector + per-input dedup.
 *
 * Verifies:
 *  - When EditFormInputs has isMultiLang=true → child inputs receive
 *    languageSelectorPosition='none' via getInputPropsWithDynamic (no per-input selector)
 *  - currentLanguage prop on children is reactive — re-evaluates when top lang changes
 *  - Backward compat: isMultiLang=false → per-input default selector position retained
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

describe('Lang selector — form-level vs per-input dedup', () => {
  const schema = [
    {
      key: 'title',
      type: 'text',
      label: 'Title',
      multiLang: true,
      availableLanguages: ['en', 'uk', 'ru'],
      currentLanguage: 'en',
      // schema asks 'append' — should be overridden to 'none' by EditFormInputs when isMultiLang=true
      languageSelectorPosition: 'append'
    },
    {
      key: 'plainField',
      type: 'text',
      label: 'Plain (non-multilang)',
      multiLang: false
    }
  ];

  it('isMultiLang=true → getInputPropsWithDynamic returns languageSelectorPosition="none"', () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: { title: { en: 'Hi', uk: 'Привіт' }, plainField: 'x' }, schema, isMultiLang: true }
    });
    // First parsed input — title (multilang). Pull props through getInputPropsWithDynamic.
    const inputs = wrapper.vm.inputs;
    expect(inputs.length).toBeGreaterThan(0);
    const propsForTitle = wrapper.vm.getInputPropsWithDynamic(inputs[0]);
    expect(propsForTitle.languageSelectorPosition).toBe('none');
  });

  it('isMultiLang=false → schema-defined languageSelectorPosition preserved (e.g. append)', () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: { title: '' }, schema, isMultiLang: false }
    });
    const inputs = wrapper.vm.inputs;
    const titleProps = wrapper.vm.getInputPropsWithDynamic(inputs[0]);
    // Either default 'append' from schema or no override — NOT forced 'none'
    expect(titleProps.languageSelectorPosition).not.toBe('none');
  });

  it('currentLanguage on children reflects current top-level lang', () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema, isMultiLang: true }
    });
    const inputs = wrapper.vm.inputs;
    expect(wrapper.vm.getInputPropsWithDynamic(inputs[0]).currentLanguage).toBe(wrapper.vm.currentLang);
  });

  it('top lang change updates getInputPropsWithDynamic.currentLanguage on next call', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {},
        schema,
        isMultiLang: true,
        langList: [
          { value: 'en', text: 'EN' },
          { value: 'uk', text: 'UK' }
        ]
      }
    });
    const inputs = wrapper.vm.inputs;
    expect(wrapper.vm.getInputPropsWithDynamic(inputs[0]).currentLanguage).toBe('en');

    // Simulate top selector change
    wrapper.vm.currentLang = 'uk';
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.getInputPropsWithDynamic(inputs[0]).currentLanguage).toBe('uk');
  });

  it('options.isMultiLang=true (alternative path) also forces languageSelectorPosition="none"', () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema, options: { isMultiLang: true } }
    });
    const inputs = wrapper.vm.inputs;
    const titleProps = wrapper.vm.getInputPropsWithDynamic(inputs[0]);
    expect(titleProps.languageSelectorPosition).toBe('none');
  });
});
