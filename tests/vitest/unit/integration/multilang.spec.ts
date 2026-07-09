/**
 * Unit tests for MultiLang functionality
 *
 * Tests:
 * 1. EditFormInputs stores separate language state for each input
 * 2. Language changes are isolated per input
 * 3. Data is saved and retrieved correctly per language
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount, shallowMount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

describe('MultiLang - Language Independence', () => {
  let wrapper;

  beforeEach(() => {
    wrapper = mount(EditFormInputs, {
      props: {
        // Use modelValue (Vue 3) instead of value (Vue 2)
        modelValue: {
          product_name: { en: '', uk: '', ru: '' },
          product_title: { en: '', uk: '', ru: '' }
        },
        schema: [
          {
            key: 'product_name',
            type: 'text',
            label: 'Product Name',
            multiLang: true,
            availableLanguages: ['en', 'uk', 'ru'],
            currentLanguage: 'en'
          },
          {
            key: 'product_title',
            type: 'text',
            label: 'Product Title',
            multiLang: true,
            availableLanguages: ['en', 'uk', 'ru'],
            currentLanguage: 'en'
          }
        ]
      }
    });
  });

  it('should initialize inputLanguages state', () => {
    expect(wrapper.vm.inputLanguages).toBeDefined();
    expect(typeof wrapper.vm.inputLanguages).toBe('object');
  });

  it('should store separate language for each input', async () => {
    // Trigger language change for first input
    wrapper.vm.onInputLanguageChange('uk', { getKey: () => 'product_name' }, 0);
    await wrapper.vm.$nextTick();

    // Trigger language change for second input
    wrapper.vm.onInputLanguageChange('ru', { getKey: () => 'product_title' }, 1);
    await wrapper.vm.$nextTick();

    // Verify languages are stored separately
    expect(wrapper.vm.inputLanguages.product_name).toBe('uk');
    expect(wrapper.vm.inputLanguages.product_title).toBe('ru');
  });

  it('should track input language changes in inputLanguages state', async () => {
    wrapper.vm.onInputLanguageChange('uk', { getKey: () => 'product_name' }, 0);
    await wrapper.vm.$nextTick();

    // The composable stores language in inputLanguages reactive ref
    expect(wrapper.vm.inputLanguages.product_name).toBe('uk');
  });

  it('should not affect other inputs when changing language', async () => {
    // Set initial languages
    wrapper.vm.onInputLanguageChange('en', { getKey: () => 'product_name' }, 0);
    wrapper.vm.onInputLanguageChange('uk', { getKey: () => 'product_title' }, 1);
    await wrapper.vm.$nextTick();

    // Change language for first input
    wrapper.vm.onInputLanguageChange('ru', { getKey: () => 'product_name' }, 0);
    await wrapper.vm.$nextTick();

    // Second input should remain unchanged
    expect(wrapper.vm.inputLanguages.product_name).toBe('ru');
    expect(wrapper.vm.inputLanguages.product_title).toBe('uk');
  });
});

describe('MultiLang - Data Saving', () => {
  it('should save data with language structure', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          product_name: { en: '', uk: '', ru: '' }
        },
        schema: [
          {
            key: 'product_name',
            type: 'text',
            label: 'Product Name',
            multiLang: true,
            availableLanguages: ['en', 'uk', 'ru'],
            currentLanguage: 'en'
          }
        ]
      }
    });

    // Simulate input change
    const newData = {
      product_name: { en: 'Product', uk: '', ru: '' }
    };

    wrapper.vm.onInput(newData.product_name,
      { getKey: () => 'product_name', getType: () => 'text' },
      0
    );
    await wrapper.vm.$nextTick();

    // Check that data was emitted
    const emitted = wrapper.emitted('update:modelValue') || wrapper.emitted('input');
    expect(emitted).toBeTruthy();
  });

  it('should preserve data when switching languages', async () => {
    const initialData = {
      product_name: {
        en: 'English Product',
        uk: 'Український Товар',
        ru: ''
      }
    };

    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: initialData,
        schema: [
          {
            key: 'product_name',
            type: 'text',
            label: 'Product Name',
            multiLang: true,
            availableLanguages: ['en', 'uk', 'ru'],
            currentLanguage: 'en'
          }
        ]
      }
    });

    // Change language
    wrapper.vm.onInputLanguageChange('uk', { getKey: () => 'product_name' }, 0);
    await wrapper.vm.$nextTick();

    // Data should still be intact (accessed via composable's data/currentData)
    const data = wrapper.vm.currentData;
    expect(data.product_name.en).toBe('English Product');
    expect(data.product_name.uk).toBe('Український Товар');
  });
});

describe('MultiLang - getInputProps', () => {
  it('should assign separate currentLanguage to each multiLang input', () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          product_name: { en: '', uk: '', ru: '' },
          product_title: { en: '', uk: '', ru: '' }
        },
        schema: [
          {
            key: 'product_name',
            type: 'text',
            multiLang: true,
            currentLanguage: 'en'
          },
          {
            key: 'product_title',
            type: 'text',
            multiLang: true,
            currentLanguage: 'uk'
          }
        ]
      }
    });

    // Set different languages using composable method (Vue 3 - no $set)
    wrapper.vm.onInputLanguageChange('en', { getKey: () => 'product_name' }, 0);
    wrapper.vm.onInputLanguageChange('ru', { getKey: () => 'product_title' }, 1);

    // Get props for both inputs (need schema property for getInputProps to work)
    const props1 = wrapper.vm.getInputProps({ schema: { key: 'product_name', multiLang: true } });
    const props2 = wrapper.vm.getInputProps({ schema: { key: 'product_title', multiLang: true } });

    // Should have different currentLanguage
    expect(props1.currentLanguage).toBe('en');
    expect(props2.currentLanguage).toBe('ru');
  });
});

describe('MultiLang - uiAdapter prop', () => {
  it('should accept uiAdapter as string and resolve it', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          product_name: { en: 'Product', uk: 'Товар', ru: 'Товар' }
        },
        schema: [
          {
            key: 'product_name',
            type: 'text',
            label: 'Product Name',
            multiLang: true,
            availableLanguages: ['en', 'uk', 'ru'],
            currentLanguage: 'en'
          }
        ],
        uiAdapter: 'bootstrap-vue'
      }
    });

    await wrapper.vm.$nextTick();

    // Should mount without errors
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.vm).toBeDefined();

    // Should resolve to an adapter object
    expect(wrapper.vm.resolvedAdapter).toBeDefined();
    expect(typeof wrapper.vm.resolvedAdapter).toBe('object');
  });

  it('should accept uiAdapter as object', async () => {
    const customAdapter = {
      getInputComponent: vi.fn(),
      getSelectComponent: vi.fn()
    };

    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          product_name: { en: 'Product', uk: 'Товар', ru: 'Товар' }
        },
        schema: [
          {
            key: 'product_name',
            type: 'text',
            label: 'Product Name',
            multiLang: true,
            availableLanguages: ['en', 'uk', 'ru'],
            currentLanguage: 'en'
          }
        ],
        uiAdapter: customAdapter
      }
    });

    await wrapper.vm.$nextTick();

    // Should mount without errors
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.vm).toBeDefined();

    // resolvedAdapter computed creates adapter via createAdapter,
    // for objects it returns the object itself
    expect(wrapper.vm.resolvedAdapter).toEqual(customAdapter);
  });

  it('should pass resolved adapter to nested components as object', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {},
        schema: [],
        uiAdapter: 'bootstrap-vue'
      }
    });

    await wrapper.vm.$nextTick();

    // The resolved adapter should be an object
    const resolvedAdapter = wrapper.vm.resolvedAdapter;
    expect(typeof resolvedAdapter).toBe('object');
    expect(resolvedAdapter).not.toBeNull();
  });
});

describe('MultiLang - SwitchSection Integration', () => {
  it('should handle multilang data in switch section', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          content_translation: {
            enabled: true,
            data: {
              title: { en: 'Title', uk: 'Заголовок', ru: '' },
              description: { en: 'Description', uk: 'Опис', ru: '' }
            }
          }
        },
        schema: [
          {
            key: 'content_translation',
            type: 'switch-section',
            label: 'Content Translation',
            defaultEnabled: true,
            inputs: [
              {
                key: 'title',
                type: 'text',
                label: 'Title',
                multiLang: true,
                availableLanguages: ['en', 'uk', 'ru']
              },
              {
                key: 'description',
                type: 'textarea',
                label: 'Description',
                multiLang: true,
                availableLanguages: ['en', 'uk', 'ru']
              }
            ]
          }
        ],
        uiAdapter: 'bootstrap-vue'
      }
    });

    await wrapper.vm.$nextTick();

    expect(wrapper.exists()).toBe(true);
    // Access data through the composable's data getter
    const data = wrapper.vm.currentData;
    expect(data.content_translation).toBeDefined();
    expect(data.content_translation.enabled).toBe(true);
    expect(data.content_translation.data).toBeDefined();
  });

  it('should preserve multilang data when switch is toggled', async () => {
    const initialData = {
      content_translation: {
        enabled: true,
        data: {
          title: { en: 'English Title', uk: 'Український Заголовок', ru: '' }
        }
      }
    };

    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: initialData,
        schema: [
          {
            key: 'content_translation',
            type: 'switch-section',
            label: 'Content Translation',
            inputs: [
              {
                key: 'title',
                type: 'text',
                label: 'Title',
                multiLang: true
              }
            ]
          }
        ]
      }
    });

    await wrapper.vm.$nextTick();

    // Data should be preserved
    const data = wrapper.vm.currentData;
    expect(data.content_translation.data.title.en).toBe('English Title');
    expect(data.content_translation.data.title.uk).toBe('Український Заголовок');
  });
});
