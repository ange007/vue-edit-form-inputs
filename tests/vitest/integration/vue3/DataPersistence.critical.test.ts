/**
 * Інтеграційні тести для реальних проблем з Columns та MultiLangSection
 * File: vue-edit-form-inputs/tests/vitest/integration/vue3/DataPersistence.critical.test.ts
 *
 * Тести які перевіряють реальні проблеми:
 * 1. Гублення даних між колонками
 * 2. Неправильне читання багатомовних даних
 */

import { shallowMount } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import EditFormInputs from '../../../../src/components/EditFormInputs.vue'

const globalStubs = {
  TextInput: true,
  TextareaInput: true,
  Columns: true,
  MultiLangSection: true,
  Section: true,
  Tabs: true,
  List: true,
  SwitchSection: true,
}

describe('CRITICAL: Data Persistence Issues - Integration Tests', () => {

  // ==========================================================================
  // ПРОБЛЕМА 1: Гублення даних між колонками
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
      ]

      const initialData = {
        col1_name: 'John',
        col1_age: '30',
        col2_email: 'john@example.com',
        col2_phone: '+123456789'
      }

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: false
        },
        global: { stubs: globalStubs }
      })

      // Емітуємо оновлення для col1
      const updatedData = {
        col1_name: 'Jane',
        col1_age: '28'
      }

      wrapper.vm.onInput(updatedData.col1_name, { getKey: () => 'col1_name' }, 0)

      await wrapper.vm.$nextTick()
      await new Promise(resolve => setTimeout(resolve, 50))

      // КРИТИЧНО: col2 дані не мають бути втрачені!
      const currentData = wrapper.vm.data

      // col1 дані повинні бути оновлені
      expect(currentData.col1_name).toBe('Jane')
      expect(currentData.col1_age).toBe('30')  // Старе значення (не змінилось)

      // КРИТИЧНО: col2 дані МАЮТЬ БУТИ ЗБЕРЕЖЕНІ!
      expect(currentData.col2_email).toBe('john@example.com')
      expect(currentData.col2_phone).toBe('+123456789')
    })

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
              inputs: [
                { type: 'text', key: 'field5' }
              ]
            }
          ]
        }
      ]

      const initialData = {
        field1: 'v1',
        field2: 'v2',
        field3: 'v3',
        field4: 'v4',
        field5: 'v5'
      }

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData
        },
        global: { stubs: globalStubs }
      })

      // Оновити field1
      wrapper.vm.onInput('new_v1', { getKey: () => 'field1' }, 0)
      await wrapper.vm.$nextTick()

      let data = wrapper.vm.data
      expect(data.field1).toBe('new_v1')
      expect(data.field3).toBe('v3')  // col2 не повинна змінитись
      expect(data.field5).toBe('v5')  // col3 не повинна змінитись

      // Оновити field3
      wrapper.vm.onInput('new_v3', { getKey: () => 'field3' }, 0)
      await wrapper.vm.$nextTick()

      data = wrapper.vm.data
      expect(data.field1).toBe('new_v1')  // col1 не повинна змінитись
      expect(data.field3).toBe('new_v3')
      expect(data.field5).toBe('v5')  // col3 не повинна змінитись
    })
  })

  // ==========================================================================
  // ПРОБЛЕМА 2: Неправильне читання багатомовних даних
  // ==========================================================================

  describe('Issue #2: MultiLang Data Write/Read Problem', () => {
    it('should be able to read multilang data after writing to one language', async () => {
      // Use flat multilang fields (not nested under multilang-section)
      // since the composable stores data at the top level of FormStore
      const schema = [
        { type: 'text', key: 'title', label: 'Title', multiLang: true },
        { type: 'textarea', key: 'body', label: 'Body', multiLang: true }
      ]

      const initialData = {
        title: { en: 'English Title', uk: 'Українська Назва' },
        body: { en: 'English Body', uk: 'Українське Тіло' }
      }

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: true,
          langList: [{ value: 'en', text: 'English' }, { value: 'uk', text: 'Українська' }]
        },
        global: { stubs: globalStubs }
      })

      // Switch to EN language
      wrapper.vm.onLanguageChange('en')
      await wrapper.vm.$nextTick()

      const titleEnValue = wrapper.vm.getInputData(
        { getKey: () => 'title', schema: { multiLang: true } },
        0
      )

      // Should be able to read the full multilang object
      expect(titleEnValue).toEqual({ en: 'English Title', uk: 'Українська Назва' })

      // Now update EN version with full multilang object
      const updatedTitle = {
        en: 'New English Title',
        uk: 'Українська Назва'
      }

      wrapper.vm.onInput(updatedTitle, { getKey: () => 'title' }, 0)
      await wrapper.vm.$nextTick()

      // After write, should be able to read both languages
      const titleAfterUpdate = wrapper.vm.getInputData(
        { getKey: () => 'title', schema: { multiLang: true } },
        0
      )

      expect(titleAfterUpdate.en).toBe('New English Title')  // EN updated
      expect(titleAfterUpdate.uk).toBe('Українська Назва')   // UK preserved
    })

    it('should preserve multilang data when switching languages', async () => {
      const schema = [
        {
          type: 'text',
          key: 'title',
          multiLang: true,
          availableLanguages: ['en', 'uk', 'ru']
        }
      ]

      const initialData = {
        title: {
          en: 'English',
          uk: 'Українська',
          ru: 'Русский'
        }
      }

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: true
        },
        global: { stubs: globalStubs }
      })

      // Перемикатись на UK
      wrapper.vm.onLanguageChange('uk')
      await wrapper.vm.$nextTick()

      // Прочитати UK версію
      let titleValue = wrapper.vm.getInputData({ getKey: () => 'title' }, 0)
      expect(titleValue).toBe('Українська')

      // Перемикатись на RU
      wrapper.vm.onLanguageChange('ru')
      await wrapper.vm.$nextTick()

      // Прочітати RU версію
      titleValue = wrapper.vm.getInputData({ getKey: () => 'title' }, 0)
      expect(titleValue).toBe('Русский')

      // Перемикатись назад на EN
      wrapper.vm.onLanguageChange('en')
      await wrapper.vm.$nextTick()

      // КРИТИЧНО: EN версія все ще там?
      titleValue = wrapper.vm.getInputData({ getKey: () => 'title' }, 0)
      expect(titleValue).toBe('English')
    })
  })

  // ==========================================================================
  // ПРОБЛЕМА 3: Комбінована - Columns + MultiLang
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
              inputs: [
                { type: 'text', key: 'col1_title', multiLang: true }
              ]
            },
            {
              type: 'column',
              size: 6,
              inputs: [
                { type: 'text', key: 'col2_email' }
              ]
            }
          ]
        }
      ]

      const initialData = {
        col1_title: { en: 'EN Title', uk: 'UK Назва' },
        col2_email: 'test@example.com'
      }

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema,
          modelValue: initialData,
          isMultiLang: true
        },
        global: { stubs: globalStubs }
      })

      // Оновити тільки col1_title EN
      const newTitle = { en: 'New EN Title', uk: 'UK Назва' }
      wrapper.vm.onInput(newTitle, { getKey: () => 'col1_title', schema: { multiLang: true } }, 0)
      await wrapper.vm.$nextTick()

      const data = wrapper.vm.data

      // КРИТИЧНО: col1_title UK версія не повинна бути втрачена!
      expect(data.col1_title.en).toBe('New EN Title')
      expect(data.col1_title.uk).toBe('UK Назва')

      // КРИТИЧНО: col2_email не повинна бути втрачена!
      expect(data.col2_email).toBe('test@example.com')
    })
  })
})

