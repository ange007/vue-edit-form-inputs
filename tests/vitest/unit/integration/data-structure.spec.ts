/**
 * Real Integration Tests for data persistence and multilang
 *
 * These tests simulate actual component usage with proper data structures
 * and verify that data is correctly saved and retrieved in all scenarios
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import _ from 'lodash';

describe('Data Persistence & MultiLang - Real Integration Tests', () => {
  describe('Scenario 1: Simple Form with MultiLang Fields', () => {
    it('should maintain flat structure for multilang data: { key: { en, uk, ru } }', async () => {
      const schema = [
        {
          type: 'text',
          key: 'product_name',
          label: 'Product Name',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        },
        {
          type: 'textarea',
          key: 'product_description',
          label: 'Product Description',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ];

      const initialData = {
        product_name: { en: 'Keyboard', uk: 'Клавіатура', ru: 'Клавиатура' },
        product_description: { en: 'Wireless keyboard', uk: 'Бездротова клавіатура', ru: 'Беспроводная клавиатура' }
      };

      const wrapper = mount(EditFormInputs, {
        props: {
          modelValue: initialData,
          schema: schema,
          isFlatten: true,
          isMultiLang: true,
          langList: [
            { value: 'en', text: 'English' },
            { value: 'uk', text: 'Українська' },
            { value: 'ru', text: 'Русский' }
          ]
        }
      });

      await wrapper.vm.$nextTick();

      // Verify initial data structure is FLAT, not nested
      // CRITICAL: Data must have a FLAT structure
      expect(wrapper.vm.data).toEqual(initialData);

      // CRITICAL: there must be NO nested structures like input_0
      expect(Object.keys(wrapper.vm.data)).toContain('product_name');
      expect(Object.keys(wrapper.vm.data)).toContain('product_description');
      expect(Object.keys(wrapper.vm.data)).not.toContain('input_0');

      // Each field should have all languages
      expect(wrapper.vm.data.product_name).toHaveProperty('en');
      expect(wrapper.vm.data.product_name).toHaveProperty('uk');
      expect(wrapper.vm.data.product_name).toHaveProperty('ru');
    });

    it('should correctly read multilang data for current language', async () => {
      const schema = [
        {
          type: 'text',
          key: 'title',
          multiLang: true
        }
      ];

      const initialData = {
        title: { en: 'Title EN', uk: 'Заголовок', ru: 'Заголовок РУ' }
      };

      const wrapper = mount(EditFormInputs, {
        props: {
          modelValue: initialData,
          schema: schema,
          isMultiLang: true,
          langList: [
            { value: 'en', text: 'English' },
            { value: 'uk', text: 'Українська' },
            { value: 'ru', text: 'Русский' }
          ]
        }
      });

      await wrapper.vm.$nextTick();

      // Test reading data in different languages
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();
      let displayValue = wrapper.vm.getInputData({ getKey: () => 'title', schema: { multiLang: true } }, 0);
      expect(displayValue).toBe('Title EN');

      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();
      displayValue = wrapper.vm.getInputData({ getKey: () => 'title', schema: { multiLang: true } }, 0);
      expect(displayValue).toBe('Заголовок');

      wrapper.vm.currentLang = 'ru';
      await wrapper.vm.$nextTick();
      displayValue = wrapper.vm.getInputData({ getKey: () => 'title', schema: { multiLang: true } }, 0);
      expect(displayValue).toBe('Заголовок РУ');
    });
  });

  describe('Scenario 2: Columns with MultiLang (CRITICAL BUG)', () => {
    it('should NOT create nested structure like { input_0: { en: {...}, uk: {...} } }', async () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            {
              type: 'text',
              key: 'section_title',
              label: 'Section Title',
              multiLang: true,
              availableLanguages: ['en', 'uk', 'ru']
            },
            {
              type: 'textarea',
              key: 'section_description',
              label: 'Section Description',
              multiLang: true,
              availableLanguages: ['en', 'uk', 'ru']
            }
          ]
        }
      ];

      const initialData = {
        section_title: { en: 'Intro', uk: 'Вступ', ru: 'Введение' },
        section_description: { en: 'Description...', uk: 'Опис...', ru: 'Описание...' }
      };

      const wrapper = mount(EditFormInputs, {
        props: {
          modelValue: initialData,
          schema: schema,
          isFlatten: true,
          isMultiLang: true,
          langList: [
            { value: 'en', text: 'English' },
            { value: 'uk', text: 'Українська' },
            { value: 'ru', text: 'Русский' }
          ]
        }
      });

      await wrapper.vm.$nextTick();

      // CRITICAL ASSERTION: Data must stay FLAT
      // ❌ WRONG: { input_0: { en: { section_title, ... }, uk: {}, ru: { ... } } }
      // ✅ RIGHT: { section_title: { en, uk, ru }, section_description: { en, uk, ru } }

      expect(wrapper.vm.data).toHaveProperty('section_title');
      expect(wrapper.vm.data).toHaveProperty('section_description');
      expect(wrapper.vm.data).not.toHaveProperty('input_0');
      expect(wrapper.vm.data).not.toHaveProperty('columns');

      // Verify structure for each field
      expect(typeof wrapper.vm.data.section_title).toBe('object');
      expect(wrapper.vm.data.section_title).toHaveProperty('en');
      expect(wrapper.vm.data.section_title).toHaveProperty('uk');
      expect(wrapper.vm.data.section_title).toHaveProperty('ru');

      // Verify all languages are present
      expect(wrapper.vm.data.section_title.en).toBe('Intro');
      expect(wrapper.vm.data.section_title.uk).toBe('Вступ');
      expect(wrapper.vm.data.section_title.ru).toBe('Введение');
    });

    it('should update only current language without losing others in Columns', async () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            {
              type: 'text',
              key: 'field1',
              multiLang: true
            }
          ]
        }
      ];

      const initialData = {
        field1: { en: 'EN', uk: 'UK', ru: 'RU' }
      };

      const wrapper = mount(EditFormInputs, {
        props: {
          modelValue: initialData,
          schema: schema,
          isMultiLang: true
        }
      });

      await wrapper.vm.$nextTick();

      // Update EN version
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();

      // Simulate user input (this would come from the text input component)
      // The composable should update only the 'en' key, preserving uk and ru
      wrapper.vm.onInput('UPDATED EN', { getKey: () => 'field1', schema: { multiLang: true } }, 0);
      await wrapper.vm.$nextTick();

      // CRITICAL: Other languages must be preserved
      expect(wrapper.vm.data.field1.en).toBe('UPDATED EN');
      expect(wrapper.vm.data.field1.uk).toBe('UK'); // MUST be preserved!
      expect(wrapper.vm.data.field1.ru).toBe('RU'); // MUST be preserved!
    });
  });

  describe('Scenario 3: Nested MultiLang Sections', () => {
    it('should handle MultiLangSection with proper flat data structure', async () => {
      const schema = [
        {
          type: 'multilang-section',
          fields: [
            {
              type: 'text',
              key: 'headline',
              label: 'Headline',
              multiLang: true
            },
            {
              type: 'textarea',
              key: 'content',
              label: 'Content',
              multiLang: true
            }
          ]
        }
      ];

      const initialData = {
        headline: { en: 'Welcome', uk: 'Добро пожаловать', ru: 'Добро пожаловать' },
        content: { en: 'Content here', uk: 'Вміст тут', ru: 'Содержание здесь' }
      };

      const wrapper = mount(EditFormInputs, {
        props: {
          modelValue: initialData,
          schema: schema,
          isMultiLang: true
        }
      });

      await wrapper.vm.$nextTick();

      // Data must be FLAT at all levels
      expect(wrapper.vm.data.headline).toHaveProperty('en');
      expect(wrapper.vm.data.headline).toHaveProperty('uk');
      expect(wrapper.vm.data.headline).toHaveProperty('ru');
    });
  });

  describe('Scenario 4: Complex - Columns inside MultiLangSection', () => {
    it('should maintain flat structure in complex nested scenarios', async () => {
      const schema = [
        {
          type: 'multilang-section',
          fields: [
            {
              type: 'columns',
              columns: [
                {
                  type: 'text',
                  key: 'col1_field',
                  multiLang: true
                },
                {
                  type: 'text',
                  key: 'col2_field',
                  multiLang: true
                }
              ]
            }
          ]
        }
      ];

      const initialData = {
        col1_field: { en: 'Column 1', uk: 'Колона 1', ru: 'Колонка 1' },
        col2_field: { en: 'Column 2', uk: 'Колона 2', ru: 'Колонка 2' }
      };

      const wrapper = mount(EditFormInputs, {
        props: {
          modelValue: initialData,
          schema: schema,
          isMultiLang: true
        }
      });

      await wrapper.vm.$nextTick();

      // Even with complex nesting, top-level data should be FLAT
      expect(wrapper.vm.data).toHaveProperty('col1_field');
      expect(wrapper.vm.data).toHaveProperty('col2_field');
      expect(wrapper.vm.data.col1_field).toHaveProperty('en');
      expect(wrapper.vm.data.col1_field).toHaveProperty('uk');
      expect(wrapper.vm.data.col1_field).toHaveProperty('ru');
    });
  });

  describe('Verification: Data should NEVER have input_0, input_1, etc keys', () => {
    it('should not wrap data in structure keys like input_0', async () => {
      const testCases = [
        {
          name: 'Simple text field',
          schema: [{ type: 'text', key: 'name' }],
          initialData: { name: 'John' }
        },
        {
          name: 'MultiLang field',
          schema: [{ type: 'text', key: 'title', multiLang: true }],
          initialData: { title: { en: 'Title', uk: 'Заголовок' } }
        },
        {
          name: 'Columns with multiple fields',
          schema: [
            {
              type: 'columns',
              columns: [
                { type: 'text', key: 'field1' },
                { type: 'text', key: 'field2' }
              ]
            }
          ],
          initialData: { field1: 'Value 1', field2: 'Value 2' }
        }
      ];

      for (const testCase of testCases) {
        const wrapper = mount(EditFormInputs, {
          props: {
            modelValue: testCase.initialData,
            schema: testCase.schema
          }
        });

        await wrapper.vm.$nextTick();

        // Check that data keys do NOT contain input_0, input_1, etc
        const dataKeys = Object.keys(wrapper.vm.data);
        const hasStructureKeys = dataKeys.some(key => /^input_\d+$/.test(key));

        expect(
          hasStructureKeys,
          `Test "${testCase.name}" should NOT have structure keys like input_0, but got: ${JSON.stringify(dataKeys)}`
        ).toBe(false);

        // Check that initial data keys ARE present
        const initialKeys = Object.keys(testCase.initialData);
        for (const key of initialKeys) {
          expect(dataKeys, `Test "${testCase.name}" should have key "${key}"`).toContain(key);
        }
      }
    });
  });
});
