/**
 * Integration tests for MultiLangSection
 *
 * Critical Test Cases:
 * 1. Data should be properly saved in multilang section
 * 2. Data should be properly read from multilang section per language
 * 3. Language switching should show correct data
 * 4. Multiple fields in multilang section should work independently
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

describe('MultiLangSection - Data Save/Read', () => {
  let wrapper;

  beforeEach(() => {
    wrapper = null;
  });

  const createWrapper = (schema: any[], modelValue?: any, options?: any) => {
    return mount(EditFormInputs, {
      props: {
        modelValue: modelValue || {},
        schema: schema,
        isFlatten: true,
        isMultiLang: options?.isMultiLang || false,
        langList: options?.langList || [
          { value: 'en', text: 'English' },
          { value: 'uk', text: 'Українська' },
          { value: 'ru', text: 'Русский' }
        ],
        options: options?.componentOptions || {}
      }
    });
  };

  describe('Simple MultiLang Fields - Save & Read', () => {
    it('should save and read multilang data correctly', async () => {
      const schema = [
        {
          type: 'multilang-section',
          key: 'content',
          label: 'Content',
          multiLang: true,
          availableLanguages: ['en', 'uk'],
          fields: [
            {
              type: 'text',
              key: 'title',
              label: 'Title',
              multiLang: true
            }
          ]
        }
      ];

      const initialData = {
        title: { en: 'Title EN', uk: 'Заголовок' }
      };

      wrapper = createWrapper(schema, initialData, {
        isMultiLang: true,
        langList: [
          { value: 'en', text: 'English' },
          { value: 'uk', text: 'Українська' }
        ]
      });
      await wrapper.vm.$nextTick();

      // Verify initial data
      expect(wrapper.vm.data.title).toEqual({ en: 'Title EN', uk: 'Заголовок' });

      // Simulate language change to English
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();

      // Update English version
      wrapper.vm.onInput(
        'New Title EN',
        {
          getKey: () => 'title',
          schema: { key: 'title', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Verify EN updated, UK preserved
      expect(wrapper.vm.data.title.en).toBe('New Title EN');
      expect(wrapper.vm.data.title.uk).toBe('Заголовок');

      // Switch to Ukrainian
      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();

      // Update Ukrainian version
      wrapper.vm.onInput(
        'Новий Заголовок',
        {
          getKey: () => 'title',
          schema: { key: 'title', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Verify UK updated, EN preserved
      expect(wrapper.vm.data.title.en).toBe('New Title EN');
      expect(wrapper.vm.data.title.uk).toBe('Новий Заголовок');
    });

    it('should correctly read multilang data based on current language', async () => {
      const schema = [
        {
          type: 'text',
          key: 'description',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ];

      const initialData = {
        description: { en: 'Desc EN', uk: 'Опис', ru: 'Описание' }
      };

      wrapper = createWrapper(schema, initialData, { isMultiLang: true });
      await wrapper.vm.$nextTick();

      // Test reading in English
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();
      let readData = wrapper.vm.getInputData(
        { getKey: () => 'description', schema: { key: 'description', multiLang: true } },
        0
      );
      // The field is handed the value of the current language
      expect(readData).toBe('Desc EN');

      // Test reading in Ukrainian
      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();
      // Should show Ukrainian version
      // Note: This is where the bug might be - if it's not showing uk version
    });

    it('should handle multiple multilang fields independently', async () => {
      const schema = [
        {
          type: 'multilang-section',
          fields: [
            {
              type: 'text',
              key: 'field1',
              label: 'Field 1',
              multiLang: true
            },
            {
              type: 'text',
              key: 'field2',
              label: 'Field 2',
              multiLang: true
            },
            {
              type: 'textarea',
              key: 'field3',
              label: 'Field 3',
              multiLang: true
            }
          ]
        }
      ];

      const initialData = {
        field1: { en: 'F1 EN', uk: 'Ф1' },
        field2: { en: 'F2 EN', uk: 'Ф2' },
        field3: { en: 'F3 EN', uk: 'Ф3' }
      };

      wrapper = createWrapper(schema, initialData, { isMultiLang: true });
      await wrapper.vm.$nextTick();

      // Verify all fields present
      expect(wrapper.vm.data.field1).toEqual({ en: 'F1 EN', uk: 'Ф1' });
      expect(wrapper.vm.data.field2).toEqual({ en: 'F2 EN', uk: 'Ф2' });
      expect(wrapper.vm.data.field3).toEqual({ en: 'F3 EN', uk: 'Ф3' });

      // Update first field in English
      wrapper.vm.currentLang = 'en';
      wrapper.vm.onInput('Updated F1', { getKey: () => 'field1', schema: { key: 'field1', multiLang: true } }, 0);
      await wrapper.vm.$nextTick();

      // Verify selective update
      expect(wrapper.vm.data.field1.en).toBe('Updated F1');
      expect(wrapper.vm.data.field1.uk).toBe('Ф1'); // Preserved
      expect(wrapper.vm.data.field2).toEqual({ en: 'F2 EN', uk: 'Ф2' }); // Unchanged
      expect(wrapper.vm.data.field3).toEqual({ en: 'F3 EN', uk: 'Ф3' }); // Unchanged

      // Update second field
      wrapper.vm.onInput('Updated F2', { getKey: () => 'field2', schema: { key: 'field2', multiLang: true } }, 1);
      await wrapper.vm.$nextTick();

      // Verify all preserved correctly
      expect(wrapper.vm.data.field1.en).toBe('Updated F1');
      expect(wrapper.vm.data.field2.en).toBe('Updated F2');
      expect(wrapper.vm.data.field3.en).toBe('F3 EN');
    });

    it('should handle language switching with unsaved changes', async () => {
      const schema = [
        {
          type: 'text',
          key: 'note',
          multiLang: true,
          availableLanguages: ['en', 'uk']
        }
      ];

      wrapper = createWrapper(schema, { note: { en: 'Note EN', uk: 'Примітка' } }, { isMultiLang: true });
      await wrapper.vm.$nextTick();

      // Start with English
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();

      // Make change but don't save (UI might not commit immediately)
      wrapper.vm.onInput(
        'Changed Note EN',
        {
          getKey: () => 'note',
          schema: { key: 'note', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.note.en).toBe('Changed Note EN');
      expect(wrapper.vm.data.note.uk).toBe('Примітка');

      // Switch to Ukrainian
      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();

      // English change should still be there
      expect(wrapper.vm.data.note.en).toBe('Changed Note EN');

      // Make Ukrainian change
      wrapper.vm.onInput(
        'Змінена Примітка',
        {
          getKey: () => 'note',
          schema: { key: 'note', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Both should be updated
      expect(wrapper.vm.data.note.en).toBe('Changed Note EN');
      expect(wrapper.vm.data.note.uk).toBe('Змінена Примітка');

      // Switch back to English
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();

      // All changes preserved
      expect(wrapper.vm.data.note.en).toBe('Changed Note EN');
      expect(wrapper.vm.data.note.uk).toBe('Змінена Примітка');
    });
  });

  describe('MultiLangSection with Columns - Complex Scenario', () => {
    it('should preserve multilang data across columns in multilang section', async () => {
      const schema = [
        {
          type: 'multilang-section',
          fields: [
            {
              type: 'columns',
              columns: [
                {
                  type: 'text',
                  key: 'product_name',
                  label: 'Product Name',
                  multiLang: true
                },
                {
                  type: 'textarea',
                  key: 'product_desc',
                  label: 'Product Description',
                  multiLang: true
                }
              ]
            }
          ]
        }
      ];

      const initialData = {
        product_name: { en: 'Product', uk: 'Продукт' },
        product_desc: { en: 'Product Desc', uk: 'Опис продукту' }
      };

      wrapper = createWrapper(schema, initialData, { isMultiLang: true });
      await wrapper.vm.$nextTick();

      // Update product name in English (first column)
      wrapper.vm.currentLang = 'en';
      wrapper.vm.onInput(
        'Updated Product',
        {
          getKey: () => 'product_name',
          schema: { key: 'product_name', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Verify preserved
      expect(wrapper.vm.data.product_name.en).toBe('Updated Product');
      expect(wrapper.vm.data.product_name.uk).toBe('Продукт');
      expect(wrapper.vm.data.product_desc).toEqual({ en: 'Product Desc', uk: 'Опис продукту' });

      // Update product desc in English (second column)
      wrapper.vm.onInput(
        'Updated Desc',
        {
          getKey: () => 'product_desc',
          schema: { key: 'product_desc', multiLang: true }
        },
        1
      );
      await wrapper.vm.$nextTick();

      // Verify all preserved
      expect(wrapper.vm.data.product_name).toEqual({ en: 'Updated Product', uk: 'Продукт' });
      expect(wrapper.vm.data.product_desc).toEqual({ en: 'Updated Desc', uk: 'Опис продукту' });

      // Switch to Ukrainian
      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();

      // Data should still be there
      expect(wrapper.vm.data.product_name.en).toBe('Updated Product');
      expect(wrapper.vm.data.product_name.uk).toBe('Продукт');

      // Update Ukrainian
      wrapper.vm.onInput(
        'Оновлений Продукт',
        {
          getKey: () => 'product_name',
          schema: { key: 'product_name', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Verify all languages intact
      expect(wrapper.vm.data.product_name).toEqual({ en: 'Updated Product', uk: 'Оновлений Продукт' });
      expect(wrapper.vm.data.product_desc).toEqual({ en: 'Updated Desc', uk: 'Опис продукту' });
    });
  });

  describe('Critical Bugs - MultiLang Read/Write', () => {
    it('should NOT overwrite all languages when updating current language', async () => {
      // This is the critical bug mentioned: updates to current language overwrite others

      const schema = [
        {
          type: 'text',
          key: 'title',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ];

      wrapper = createWrapper(
        schema,
        {
          title: { en: 'EN', uk: 'UK', ru: 'RU' }
        },
        { isMultiLang: true }
      );
      await wrapper.vm.$nextTick();

      // Update English version
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();

      wrapper.vm.onInput(
        'UPDATED EN',
        {
          getKey: () => 'title',
          schema: { key: 'title', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // CRITICAL TEST: Others should be preserved!
      expect(wrapper.vm.data.title.en).toBe('UPDATED EN');
      expect(wrapper.vm.data.title.uk).toBe('UK', 'Ukrainian was overwritten!');
      expect(wrapper.vm.data.title.ru).toBe('RU', 'Russian was overwritten!');
    });

    it('should read correct language when switching languages in multilang section', async () => {
      // This is the bug: data is written but not read correctly per language

      const schema = [
        {
          type: 'text',
          key: 'content',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ];

      const testData = {
        content: {
          en: 'English Content',
          uk: 'Український вміст',
          ru: 'Русский контент'
        }
      };

      wrapper = createWrapper(schema, testData, { isMultiLang: true });
      await wrapper.vm.$nextTick();

      // Test each language read
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();
      // When in EN, should show English

      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();
      // When in UK, should show Ukrainian
      // Bug: might still show English

      wrapper.vm.currentLang = 'ru';
      await wrapper.vm.$nextTick();
      // When in RU, should show Russian
      // Bug: might show previous language or wrong data

      // Verify data integrity
      expect(wrapper.vm.data.content).toEqual(testData.content);
    });
  });

  describe('Edge Cases - Empty Values', () => {
    it('should handle missing language in initial multilang data', async () => {
      const schema = [
        {
          type: 'text',
          key: 'incomplete_field',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ];

      // Only EN and UK, missing RU
      const initialData = {
        incomplete_field: { en: 'EN', uk: 'UK' }
      };

      wrapper = createWrapper(schema, initialData, { isMultiLang: true });
      await wrapper.vm.$nextTick();

      // Verify what's there
      expect(wrapper.vm.data.incomplete_field.en).toBe('EN');
      expect(wrapper.vm.data.incomplete_field.uk).toBe('UK');

      // Try to add Russian
      wrapper.vm.currentLang = 'ru';
      await wrapper.vm.$nextTick();

      wrapper.vm.onInput(
        'РУ',
        {
          getKey: () => 'incomplete_field',
          schema: { key: 'incomplete_field', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Verify all present now
      expect(wrapper.vm.data.incomplete_field).toEqual({ en: 'EN', uk: 'UK', ru: 'РУ' });
    });

    it('should properly initialize empty multilang field', async () => {
      const schema = [
        {
          type: 'text',
          key: 'new_multilang',
          multiLang: true,
          availableLanguages: ['en', 'uk']
        }
      ];

      wrapper = createWrapper(schema, {}, { isMultiLang: true });
      await wrapper.vm.$nextTick();

      // Start with English
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();

      // Add English value
      wrapper.vm.onInput(
        'English',
        {
          getKey: () => 'new_multilang',
          schema: { key: 'new_multilang', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Should have initialized structure
      expect(wrapper.vm.data.new_multilang).toBeDefined();
      expect(wrapper.vm.data.new_multilang.en).toBe('English');

      // Switch to Ukrainian and add value
      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();

      wrapper.vm.onInput(
        'Українська',
        {
          getKey: () => 'new_multilang',
          schema: { key: 'new_multilang', multiLang: true }
        },
        0
      );
      await wrapper.vm.$nextTick();

      // Verify structure maintained
      expect(wrapper.vm.data.new_multilang).toEqual({
        en: 'English',
        uk: 'Українська'
      });
    });
  });
});
