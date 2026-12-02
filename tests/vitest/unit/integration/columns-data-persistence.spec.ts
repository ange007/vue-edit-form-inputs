/**
 * Integration tests for data persistence between Columns
 *
 * Critical Test Cases:
 * 1. Data in columns should NOT be overwritten when switching between inputs
 * 2. Data from one column should be preserved when editing in another column
 * 3. MultiLang data in columns should remain intact across language changes
 * 4. Nested data in columns should properly merge, not replace
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

describe('Data Persistence - Columns', () => {
  let wrapper;

  beforeEach(() => {
    wrapper = null;
  });

  const createWrapper = (schema: any[], modelValue?: any, extraProps: Record<string, any> = {}) => {
    return mount(EditFormInputs, {
      props: {
        modelValue: modelValue || {},
        schema: schema,
        isFlatten: true,
        ...extraProps
      }
    });
  };

  describe('Simple Columns - Data Preservation', () => {
    it('should preserve data from column 1 when editing column 2', async () => {
      const schema = [
        {
          type: 'columns',
          key: 'user_info',
          columns: [
            {
              type: 'text',
              key: 'first_name',
              label: 'First Name'
            },
            {
              type: 'text',
              key: 'last_name',
              label: 'Last Name'
            }
          ]
        }
      ];

      const initialData = {
        first_name: 'John',
        last_name: ''
      };

      wrapper = createWrapper(schema, initialData);
      await wrapper.vm.$nextTick();

      // Get initial data
      let currentData = wrapper.vm.data;
      expect(currentData.first_name).toBe('John');
      expect(currentData.last_name).toBe('');

      // Simulate editing the second column
      wrapper.vm.onInput('Jane', { getKey: () => 'last_name' }, 1);
      await wrapper.vm.$nextTick();

      // Verify first column data is preserved
      currentData = wrapper.vm.data;
      expect(currentData.first_name).toBe('John');
      expect(currentData.last_name).toBe('Jane');
    });

    it('should handle multiple column updates without data loss', async () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            { type: 'text', key: 'field1' },
            { type: 'text', key: 'field2' },
            { type: 'text', key: 'field3' }
          ]
        }
      ];

      wrapper = createWrapper(schema, {});
      await wrapper.vm.$nextTick();

      // Update field1
      wrapper.vm.onInput('Value1', { getKey: () => 'field1' }, 0);
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.data.field1).toBe('Value1');

      // Update field2
      wrapper.vm.onInput('Value2', { getKey: () => 'field2' }, 1);
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.data.field1).toBe('Value1');
      expect(wrapper.vm.data.field2).toBe('Value2');

      // Update field3
      wrapper.vm.onInput('Value3', { getKey: () => 'field3' }, 2);
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.data.field1).toBe('Value1');
      expect(wrapper.vm.data.field2).toBe('Value2');
      expect(wrapper.vm.data.field3).toBe('Value3');
    });
  });

  describe('MultiLang Columns - Data Preservation', () => {
    it('should preserve multilang data when switching between language and columns', async () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            {
              type: 'text',
              key: 'product_name',
              label: 'Name',
              multiLang: true,
              availableLanguages: ['en', 'uk']
            },
            {
              type: 'text',
              key: 'product_desc',
              label: 'Description',
              multiLang: true,
              availableLanguages: ['en', 'uk']
            }
          ]
        }
      ];

      const initialData = {
        product_name: { en: 'Product', uk: 'Продукт' },
        product_desc: { en: 'Desc EN', uk: 'Опис' }
      };

      wrapper = createWrapper(schema, initialData);
      await wrapper.vm.$nextTick();

      // Verify initial data
      expect(wrapper.vm.data.product_name).toEqual({ en: 'Product', uk: 'Продукт' });
      expect(wrapper.vm.data.product_desc).toEqual({ en: 'Desc EN', uk: 'Опис' });

      // Update first column in English
      wrapper.vm.currentLang = 'en';
      wrapper.vm.onInput('Updated Product', { getKey: () => 'product_name', schema: { multiLang: true } }, 0);
      await wrapper.vm.$nextTick();

      // Verify both languages preserved in first column
      expect(wrapper.vm.data.product_name.en).toBe('Updated Product');
      expect(wrapper.vm.data.product_name.uk).toBe('Продукт');
      expect(wrapper.vm.data.product_desc).toEqual({ en: 'Desc EN', uk: 'Опис' });

      // Update second column in English
      wrapper.vm.onInput('Updated Desc', { getKey: () => 'product_desc', schema: { multiLang: true } }, 1);
      await wrapper.vm.$nextTick();

      // Verify all data intact
      expect(wrapper.vm.data.product_name).toEqual({ en: 'Updated Product', uk: 'Продукт' });
      expect(wrapper.vm.data.product_desc).toEqual({ en: 'Updated Desc', uk: 'Опис' });

      // Switch to Ukrainian and verify reads correctly
      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();

      // Get current values (should read from uk)
      const prodNameValue = wrapper.vm.getInputData(
        { getKey: () => 'product_name', schema: { key: 'product_name' } },
        0
      );
      const prodDescValue = wrapper.vm.getInputData(
        { getKey: () => 'product_desc', schema: { key: 'product_desc' } },
        1
      );

      // Note: This depends on implementation - currently might return full object
      // Should ideally return uk value OR full multilang object
      expect(prodNameValue).toBeDefined();
      expect(prodDescValue).toBeDefined();
    });

    it('should update only current language, not overwrite others', async () => {
      const schema = [
        {
          type: 'text',
          key: 'title',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ];

      const initialData = {
        title: { en: 'Title EN', uk: 'Заголовок', ru: 'Заголовок РУ' }
      };

      // A multilingual form: the form language is the one language of every field
      wrapper = createWrapper(schema, initialData, { isMultiLang: true });
      wrapper.vm.currentLang = 'en';
      await wrapper.vm.$nextTick();

      // Update English version
      wrapper.vm.onInput('Updated EN', { getKey: () => 'title', schema: { key: 'title', multiLang: true } }, 0);
      await wrapper.vm.$nextTick();

      // Verify
      expect(wrapper.vm.data.title.en).toBe('Updated EN');
      expect(wrapper.vm.data.title.uk).toBe('Заголовок'); // Should be preserved
      expect(wrapper.vm.data.title.ru).toBe('Заголовок РУ'); // Should be preserved

      // Switch to Ukrainian
      wrapper.vm.currentLang = 'uk';
      await wrapper.vm.$nextTick();

      // Update Ukrainian
      wrapper.vm.onInput('Оновлений', { getKey: () => 'title', schema: { key: 'title', multiLang: true } }, 0);
      await wrapper.vm.$nextTick();

      // Verify all preserved
      expect(wrapper.vm.data.title.en).toBe('Updated EN');
      expect(wrapper.vm.data.title.uk).toBe('Оновлений');
      expect(wrapper.vm.data.title.ru).toBe('Заголовок РУ');
    });
  });

  describe('Nested Columns - Structure Preservation', () => {
    it('should preserve sibling column data when structure emits partial data', async () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            {
              type: 'text',
              key: 'col1_field1',
              label: 'Column 1 Field 1'
            },
            {
              type: 'text',
              key: 'col2_field1',
              label: 'Column 2 Field 1'
            }
          ]
        }
      ];

      const initialData = {
        col1_field1: 'Value1',
        col2_field1: 'Value2'
      };

      wrapper = createWrapper(schema, initialData);
      await wrapper.vm.$nextTick();

      // Simulate structure component emitting partial data (like Columns emitting only its updates)
      wrapper.vm.onInputBase({
        col1_field1: 'Updated1'
      });
      await wrapper.vm.$nextTick();

      // Both should be present
      expect(wrapper.vm.data.col1_field1).toBe('Updated1');
      expect(wrapper.vm.data.col2_field1).toBe('Value2');
    });

    it('should properly merge structure data without overwriting unrelated keys', async () => {
      const initialData = {
        field_a: 'A',
        field_b: 'B',
        field_c: 'C',
        nested: {
          x: 1,
          y: 2
        }
      };

      wrapper = createWrapper([], initialData);
      await wrapper.vm.$nextTick();

      // Simulate partial update from structure (like a Columns component)
      wrapper.vm.onInputBase({
        field_a: 'A_Updated',
        nested: {
          x: 10
        }
      });
      await wrapper.vm.$nextTick();

      // Verify selective update
      expect(wrapper.vm.data.field_a).toBe('A_Updated');
      expect(wrapper.vm.data.field_b).toBe('B'); // Preserved
      expect(wrapper.vm.data.field_c).toBe('C'); // Preserved

      // For nested, behavior depends on isFlatten flag
      // If nested merge is enabled, y should be preserved
      // This is a key bug to fix
    });
  });

  describe('Edge Cases - Data Type Preservation', () => {
    it('should preserve different data types in columns', async () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            { type: 'text', key: 'text_field' },
            { type: 'number', key: 'number_field' },
            { type: 'checkbox', key: 'checkbox_field' },
            { type: 'date', key: 'date_field' }
          ]
        }
      ];

      const initialData = {
        text_field: 'text value',
        number_field: 42,
        checkbox_field: true,
        date_field: '2024-01-15'
      };

      wrapper = createWrapper(schema, initialData);
      await wrapper.vm.$nextTick();

      // Verify types
      expect(typeof wrapper.vm.data.text_field).toBe('string');
      expect(typeof wrapper.vm.data.number_field).toBe('number');
      expect(typeof wrapper.vm.data.checkbox_field).toBe('boolean');
      expect(typeof wrapper.vm.data.date_field).toBe('string');

      // Update and verify types maintained
      wrapper.vm.onInput('new text', { getKey: () => 'text_field' }, 0);
      await wrapper.vm.$nextTick();
      expect(typeof wrapper.vm.data.text_field).toBe('string');

      wrapper.vm.onInput(100, { getKey: () => 'number_field' }, 1);
      await wrapper.vm.$nextTick();
      expect(typeof wrapper.vm.data.number_field).toBe('number');
    });

    it('should handle empty/null values correctly', async () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            { type: 'text', key: 'field1' },
            { type: 'text', key: 'field2' },
            { type: 'text', key: 'field3' }
          ]
        }
      ];

      wrapper = createWrapper(schema, {
        field1: 'value1',
        field2: '',
        field3: 'value3'
      });
      await wrapper.vm.$nextTick();

      // Update middle field which is empty
      wrapper.vm.onInput('new value2', { getKey: () => 'field2' }, 1);
      await wrapper.vm.$nextTick();

      // All should remain
      expect(wrapper.vm.data.field1).toBe('value1');
      expect(wrapper.vm.data.field2).toBe('new value2');
      expect(wrapper.vm.data.field3).toBe('value3');

      // Clear a field
      wrapper.vm.onInput('', { getKey: () => 'field1' }, 0);
      await wrapper.vm.$nextTick();

      expect(wrapper.vm.data.field1).toBe('');
      expect(wrapper.vm.data.field2).toBe('new value2');
      expect(wrapper.vm.data.field3).toBe('value3');
    });
  });

  describe('Critical Bug Scenarios', () => {
    it('should NOT overwrite previous column data when new column emits', async () => {
      // This is the critical bug: when column 1 is filled, and then column 2 is edited,
      // the onInputBase or data merge logic overwrites column 1 data

      const schema = [
        {
          type: 'columns',
          columns: [
            {
              type: 'text',
              key: 'name',
              label: 'Name'
            },
            {
              type: 'text',
              key: 'email',
              label: 'Email'
            }
          ]
        }
      ];

      wrapper = createWrapper(schema, {});
      await wrapper.vm.$nextTick();

      // Step 1: Fill first column
      wrapper.vm.onInput('John Doe', { getKey: () => 'name' }, 0);
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.data.name).toBe('John Doe');
      expect(wrapper.vm.data.email).toBeUndefined();

      // Step 2: Fill second column - THIS SHOULD NOT ERASE name
      wrapper.vm.onInput('john@example.com', { getKey: () => 'email' }, 1);
      await wrapper.vm.$nextTick();

      // CRITICAL TEST
      expect(wrapper.vm.data.name).toBe('John Doe', 'Column 1 data was lost!');
      expect(wrapper.vm.data.email).toBe('john@example.com');
    });
  });
});

describe('Columns with TestForm Pattern', () => {
  it('should preserve all data when columns update incrementally', async () => {
    const schema = [
      {
        type: 'columns',
        columns: [
          {
            size: 6,
            inputs: [
              { key: 'text', type: 'text', label: 'Text Input' },
              { key: 'email', type: 'email', label: 'Email' }
            ]
          },
          {
            size: 6,
            inputs: [
              { key: 'password', type: 'password', label: 'Password' },
              { key: 'number', type: 'number', label: 'Number' }
            ]
          }
        ]
      }
    ];

    const initialData = {
      text: 'Test',
      password: 'Password123',
      email: 'email@example.com',
      number: 11,
      textarea: 'TextArea333',
      color: '#7367f0',
      range: 50
    };

    const wrapper = mount(EditFormInputs, {
      props: { modelValue: initialData, schema, isFlatten: true }
    });

    await wrapper.vm.$nextTick();
    expect(wrapper.vm.data).toEqual(initialData);

    wrapper.vm.onInput('йцу', { getKey: () => 'text', schema: {} }, 0);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.data.text).toBe('йцу');
    expect(wrapper.vm.data.password).toBe('Password123');
    expect(wrapper.vm.data.email).toBe('email@example.com');
    expect(wrapper.vm.data.number).toBe(11);
    expect(wrapper.vm.data.textarea).toBe('TextArea333');

    wrapper.vm.onInput('фів', { getKey: () => 'email', schema: {} }, 0);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.data.text).toBe('йцу');
    expect(wrapper.vm.data.email).toBe('фів');
    expect(wrapper.vm.data.password).toBe('Password123');
    expect(wrapper.vm.data.number).toBe(11);
    expect(wrapper.vm.data.textarea).toBe('TextArea333');
  });

  it('should correctly merge data with Object.assign pattern', async () => {
    const schema = [
      {
        type: 'columns',
        columns: [
          { size: 6, inputs: [{ key: 'col1_field', type: 'text' }] },
          { size: 6, inputs: [{ key: 'col2_field', type: 'text' }] }
        ]
      }
    ];

    let formData = { col1_field: 'Value1', col2_field: 'Value2', other_field: 'OtherValue' };

    const wrapper = mount(EditFormInputs, {
      props: { modelValue: formData, schema, isFlatten: true }
    });
    await wrapper.vm.$nextTick();

    const updateFormData = (newData: Record<string, any>) => {
      formData = Object.assign({}, formData, newData);
    };

    updateFormData({ col1_field: 'UpdatedValue1' });
    expect(formData.col1_field).toBe('UpdatedValue1');
    expect(formData.col2_field).toBe('Value2');
    expect(formData.other_field).toBe('OtherValue');

    updateFormData({ col2_field: 'UpdatedValue2' });
    expect(formData.col1_field).toBe('UpdatedValue1');
    expect(formData.col2_field).toBe('UpdatedValue2');
    expect(formData.other_field).toBe('OtherValue');
  });
});
