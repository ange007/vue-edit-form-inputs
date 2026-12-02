/**
 * Integration tests for real problems with Columns and MultiLangSection
 * File: vue-edit-form-inputs/tests/vitest/integration/vue3/DataPersistence.critical.test.ts
 *
 * Tests that check the real problems:
 * 1. Data loss between columns
 * 2. Incorrect reading of multilang data
 */

import { shallowMount } from '@vue/test-utils';
import { describe, it, expect, beforeEach } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const globalStubs = {
  TextInput: true,
  TextareaInput: true,
  Columns: true,
  MultiLangSection: true,
  Section: true,
  Tabs: true,
  List: true,
  SwitchSection: true
};

describe('CRITICAL: Data Persistence Issues - Integration Tests', () => {
  // ==========================================================================
  // ISSUE 1: Data loss between columns
  // ==========================================================================

  describe('Issue #1: Data Loss Between Columns', () => {
    it('should preserve col2 data when updating col1 in Columns component', async () => {
      const schema = [
        {
          type: 'columns',
          key: 'main_columns',
          inputs: [
            {
              type: 'column',
              key: 'col1',
              size: 6,
              inputs: [
                { type: 'text', key: 'col1_name', label: 'Name' },
                { type: 'text', key: 'col1_age', label: 'Age' }
              ]
            },
            {
              type: 'column',
              key: 'col2',
              size: 6,
              inputs: [
                { type: 'text', key: 'col2_email', label: 'Email' },
                { type: 'text', key: 'col2_phone', label: 'Phone' }
              ]
            }
          ]
        }
      ];

      const initialData = {
        col1_name: 'John',
        col1_age: '30',
        col2_email: 'john@example.com',
        col2_phone: '+123456789'
      };

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: false
        },
        global: { stubs: globalStubs }
      });

      // We emit an update for col1
      const updatedData = {
        col1_name: 'Jane',
        col1_age: '28'
      };

      wrapper.vm.onInput(updatedData.col1_name, { getKey: () => 'col1_name' }, 0);

      await wrapper.vm.$nextTick();
      await new Promise(resolve => setTimeout(resolve, 50));

      // CRITICAL: the col2 data must not be lost!
      const currentData = wrapper.vm.data;

      // The col1 data must be updated
      expect(currentData.col1_name).toBe('Jane');
      expect(currentData.col1_age).toBe('30'); // Old value (unchanged)

      // CRITICAL: the col2 data MUST BE PRESERVED!
      expect(currentData.col2_email).toBe('john@example.com');
      expect(currentData.col2_phone).toBe('+123456789');
    });

    it('should handle sequential updates to different columns', async () => {
      const schema = [
        {
          type: 'columns',
          inputs: [
            {
              type: 'column',
              inputs: [
                { type: 'text', key: 'field1' },
                { type: 'text', key: 'field2' }
              ]
            },
            {
              type: 'column',
              inputs: [
                { type: 'text', key: 'field3' },
                { type: 'text', key: 'field4' }
              ]
            },
            {
              type: 'column',
              inputs: [{ type: 'text', key: 'field5' }]
            }
          ]
        }
      ];

      const initialData = {
        field1: 'v1',
        field2: 'v2',
        field3: 'v3',
        field4: 'v4',
        field5: 'v5'
      };

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData
        },
        global: { stubs: globalStubs }
      });

      // Update field1
      wrapper.vm.onInput('new_v1', { getKey: () => 'field1' }, 0);
      await wrapper.vm.$nextTick();

      let data = wrapper.vm.data;
      expect(data.field1).toBe('new_v1');
      expect(data.field3).toBe('v3'); // col2 must not change
      expect(data.field5).toBe('v5'); // col3 must not change

      // Update field3
      wrapper.vm.onInput('new_v3', { getKey: () => 'field3' }, 0);
      await wrapper.vm.$nextTick();

      data = wrapper.vm.data;
      expect(data.field1).toBe('new_v1'); // col1 must not change
      expect(data.field3).toBe('new_v3');
      expect(data.field5).toBe('v5'); // col3 must not change
    });
  });

  // ==========================================================================
  // ISSUE 2: Incorrect reading of multilang data
  // ==========================================================================

  describe('Issue #2: MultiLang Data Write/Read Problem', () => {
    it('should be able to read multilang data after writing to one language', async () => {
      // Use flat multilang fields (not nested under multilang-section)
      // since the composable stores data at the top level of FormStore
      const schema = [
        { type: 'text', key: 'title', label: 'Title', multiLang: true },
        { type: 'textarea', key: 'body', label: 'Body', multiLang: true }
      ];

      const initialData = {
        title: { en: 'English Title', uk: 'Українська Назва' },
        body: { en: 'English Body', uk: 'Українське Тіло' }
      };

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: true,
          langList: [
            { value: 'en', text: 'English' },
            { value: 'uk', text: 'Українська' }
          ]
        },
        global: { stubs: globalStubs }
      });

      // Switch to EN language
      wrapper.vm.onLanguageChange('en');
      await wrapper.vm.$nextTick();

      const titleEnValue = wrapper.vm.getInputData({ getKey: () => 'title', schema: { multiLang: true } }, 0);

      // The field is handed the value of its language (the form data keeps the whole object)
      expect(titleEnValue).toBe('English Title');
      expect(wrapper.vm.currentData.title).toEqual({ en: 'English Title', uk: 'Українська Назва' });

      // Now update EN version with full multilang object
      const updatedTitle = {
        en: 'New English Title',
        uk: 'Українська Назва'
      };

      wrapper.vm.onInput(updatedTitle, { getKey: () => 'title' }, 0);
      await wrapper.vm.$nextTick();

      // After write, should be able to read both languages
      const titleAfterUpdate = wrapper.vm.getInputData({ getKey: () => 'title', schema: { multiLang: true } }, 0);

      expect(titleAfterUpdate).toBe('New English Title'); // EN updated
      expect(wrapper.vm.currentData.title.uk).toBe('Українська Назва'); // UK preserved
    });

    it('should preserve multilang data when switching languages', async () => {
      const schema = [
        {
          type: 'text',
          key: 'title',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ];

      const initialData = {
        title: {
          en: 'English',
          uk: 'Українська',
          ru: 'Русский'
        }
      };

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: true
        },
        global: { stubs: globalStubs }
      });

      // Switch to UK
      wrapper.vm.onLanguageChange('uk');
      await wrapper.vm.$nextTick();

      // Read the UK version
      let titleValue = wrapper.vm.getInputData({ getKey: () => 'title' }, 0);
      expect(titleValue).toBe('Українська');

      // Switch to RU
      wrapper.vm.onLanguageChange('ru');
      await wrapper.vm.$nextTick();

      // Read the RU version
      titleValue = wrapper.vm.getInputData({ getKey: () => 'title' }, 0);
      expect(titleValue).toBe('Русский');

      // Switch back to EN
      wrapper.vm.onLanguageChange('en');
      await wrapper.vm.$nextTick();

      // CRITICAL: is the EN version still there?
      titleValue = wrapper.vm.getInputData({ getKey: () => 'title' }, 0);
      expect(titleValue).toBe('English');
    });
  });

  // ==========================================================================
  // ISSUE 3: Combined - Columns + MultiLang
  // ==========================================================================

  describe('Issue #3: Columns with MultiLang Fields', () => {
    it('should preserve multilang fields in columns when updating', async () => {
      const schema = [
        {
          type: 'columns',
          inputs: [
            {
              type: 'column',
              size: 6,
              inputs: [{ type: 'text', key: 'col1_title', multiLang: true }]
            },
            {
              type: 'column',
              size: 6,
              inputs: [{ type: 'text', key: 'col2_email' }]
            }
          ]
        }
      ];

      const initialData = {
        col1_title: { en: 'EN Title', uk: 'UK Назва' },
        col2_email: 'test@example.com'
      };

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: true
        },
        global: { stubs: globalStubs }
      });

      // Update only col1_title EN
      const newTitle = { en: 'New EN Title', uk: 'UK Назва' };
      wrapper.vm.onInput(newTitle, { getKey: () => 'col1_title', schema: { multiLang: true } }, 0);
      await wrapper.vm.$nextTick();

      const data = wrapper.vm.data;

      // CRITICAL: the col1_title UK version must not be lost!
      expect(data.col1_title.en).toBe('New EN Title');
      expect(data.col1_title.uk).toBe('UK Назва');

      // CRITICAL: col2_email must not be lost!
      expect(data.col2_email).toBe('test@example.com');
    });
  });
});
