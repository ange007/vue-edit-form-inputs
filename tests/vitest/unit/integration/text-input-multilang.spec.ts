/**
 * Unit tests for Text Input MultiLang functionality
 *
 * Tests:
 * 1. translatedValue returns correct value for current language
 * 2. handleMultiLangInput saves data correctly
 * 3. Language changes update displayed value
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import BootstrapTextInput from '../../../../src/components/inputs/text/adapters/bootstrap-vue.vue';

describe('Text Input - MultiLang translatedValue', () => {
  it('should return value for current language', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: {
          en: 'English Product',
          uk: 'Український Товар',
          ru: 'Русский Товар'
        },
        multiLang: true,
        currentLanguage: 'en'
      }
    });

    // Should show EN value
    expect(wrapper.vm.translatedValue).toBe('English Product');

    // Change language to UK via prop (reactive currentLanguage)
    await wrapper.setProps({ currentLanguage: 'uk' });
    await wrapper.vm.$nextTick();

    // Should show UK value
    expect(wrapper.vm.translatedValue).toBe('Український Товар');
  });

  it('should return empty string for non-existent language', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: {
          en: 'English Product',
          uk: ''
        },
        multiLang: true,
        currentLanguage: 'uk'
      }
    });

    expect(wrapper.vm.translatedValue).toBe('');
  });

  it('should handle non-multiLang mode', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: 'Simple text',
        multiLang: false
      }
    });

    expect(wrapper.vm.translatedValue).toBe('Simple text');
  });
});

describe('Text Input - MultiLang handleMultiLangInput', () => {
  it('should save value to current language', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: {
          en: '',
          uk: '',
          ru: ''
        },
        multiLang: true,
        currentLanguage: 'en'
      }
    });

    // Simulate input
    wrapper.vm.handleMultiLangInput('Test Product');
    await wrapper.vm.$nextTick();

    // Should emit with correct structure
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted[0][0]).toEqual({
      en: 'Test Product',
      uk: '',
      ru: ''
    });
  });

  it('should preserve other languages when saving', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: {
          en: 'English Product',
          uk: 'Український Товар',
          ru: ''
        },
        multiLang: true,
        currentLanguage: 'ru'
      }
    });

    // Save to RU
    wrapper.vm.handleMultiLangInput('Русский Товар');
    await wrapper.vm.$nextTick();

    // Should preserve EN and UK
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted[0][0]).toEqual({
      en: 'English Product',
      uk: 'Український Товар',
      ru: 'Русский Товар'
    });
  });

  it('should create multiLang object if modelValue is not object', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: '',
        multiLang: true,
        currentLanguage: 'en'
      }
    });

    wrapper.vm.handleMultiLangInput('New Value');
    await wrapper.vm.$nextTick();

    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted[0][0]).toEqual({
      en: 'New Value'
    });
  });

  it('should handle non-multiLang mode', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: 'Simple',
        multiLang: false
      }
    });

    wrapper.vm.handleMultiLangInput('Updated');
    await wrapper.vm.$nextTick();

    // Should emit simple string
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted[0][0]).toBe('Updated');
  });
});

describe('Text Input - Language Change', () => {
  it('should update internalLang when currentLanguage prop changes', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: { en: '', uk: '' },
        multiLang: true,
        currentLanguage: 'en'
      }
    });

    expect(wrapper.vm.internalLang).toBe('en');

    // Change prop
    await wrapper.setProps({ currentLanguage: 'uk' });
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.internalLang).toBe('uk');
  });

  it('should emit update:currentLanguage when language changes', async () => {
    const wrapper = mount(BootstrapTextInput, {
      props: {
        modelValue: { en: '', uk: '' },
        multiLang: true,
        currentLanguage: 'en'
      }
    });

    // Change language via setter
    wrapper.vm.currentLang = 'uk';
    await wrapper.vm.$nextTick();

    const emitted = wrapper.emitted('update:currentLanguage');
    expect(emitted).toBeTruthy();
    expect(emitted[0][0]).toBe('uk');
  });
});
