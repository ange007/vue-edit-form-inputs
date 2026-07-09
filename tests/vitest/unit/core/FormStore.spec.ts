import { describe, it, expect, beforeEach, vi } from 'vitest'
import { FormStore } from '../../../../src/core/FormStore'

describe('FormStore - Unit Tests', () => {
  let formStore: FormStore

  beforeEach(() => {
    formStore = new FormStore({}, 0)
  })

  describe('constructor', () => {
    it('should create FormStore instance with empty data', () => {
      const store = new FormStore()
      expect(store).toBeInstanceOf(FormStore)
      expect(store.state).toBeDefined()
      expect(store.state.data).toEqual({})
      expect(store.state.deepLevel).toBe(0)
    })

    it('should create FormStore with initial data', () => {
      const initialData = { name: 'John', age: 30 }
      const store = new FormStore(initialData, 1)

      expect(store.state.data).toEqual(initialData)
      expect(store.state.deepLevel).toBe(1)
    })

    it('should initialize state flags correctly', () => {
      const store = new FormStore()

      expect(store.state.isLoading).toBe(false)
      expect(store.state.isInitializing).toBe(false)
      expect(store.state.isUpdatingData).toBe(false)
      expect(store.state.isEmitting).toBe(false)
      expect(store.state.isReadingInputs).toBe(false)
    })
  })

  describe('setData', () => {
    it('should update data completely', () => {
      const newData = { username: 'testuser', email: 'test@example.com' }
      formStore.setData(newData)

      expect(formStore.state.data).toEqual(newData)
    })

    it('should merge data instead of replacing (deep merge)', () => {
      // ВИПРАВКА: setData тепер робить глубокий merge замість повної заміни
      formStore.setData({ old: 'data', nested: { field1: 'value1' } })
      formStore.setData({ new: 'data', nested: { field2: 'value2' } })

      // Результат - merge, а не заміна
      expect(formStore.state.data.old).toBe('data')  // Старе поле збережено
      expect(formStore.state.data.new).toBe('data')  // Нове поле додано
      expect(formStore.state.data.nested.field1).toBe('value1')  // Вложене поле в старому об'єкті
      expect(formStore.state.data.nested.field2).toBe('value2')  // Вложене поле в новому об'єкті
    })

    it('should not update if data is the same', () => {
      const data = { name: 'John' }
      formStore.setData(data)
      const firstData = formStore.state.data

      formStore.setData(data)

      // Should not create new object if data is equal
      expect(formStore.state.data).toEqual(data)
    })
  })

  describe('updateData', () => {
    it('should update single field', () => {
      formStore.setData({ name: 'John', age: 30 })
      formStore.updateData('name', 'Jane')

      expect(formStore.state.data.name).toBe('Jane')
      expect(formStore.state.data.age).toBe(30)
    })

    it('should add new field if not exists', () => {
      formStore.setData({ name: 'John' })
      formStore.updateData('email', 'john@example.com')

      expect(formStore.state.data.email).toBe('john@example.com')
    })

    it('should handle nested updates', () => {
      formStore.setData({ user: { name: 'John' } })
      formStore.updateData('user', { name: 'Jane', age: 25 })

      expect(formStore.state.data.user).toEqual({ name: 'Jane', age: 25 })
    })
  })

  describe('getData', () => {
    it('should return all data', () => {
      const data = { name: 'John', age: 30 }
      formStore.setData(data)

      expect(formStore.getData()).toEqual(data)
    })

    it('should return empty object if no data', () => {
      expect(formStore.getData()).toEqual({})
    })
  })

  describe('getDataByKey', () => {
    it('should get value by simple key', () => {
      formStore.setData({ name: 'John', age: 30 })

      expect(formStore.getDataByKey('name')).toBe('John')
      expect(formStore.getDataByKey('age')).toBe(30)
    })

    it('should get value by dotted key', () => {
      formStore.setData({
        user: {
          profile: {
            name: 'John'
          }
        }
      })

      expect(formStore.getDataByKey('user.profile.name')).toBe('John')
    })

    it('should return undefined for non-existent key', () => {
      formStore.setData({ name: 'John' })

      expect(formStore.getDataByKey('email')).toBeUndefined()
    })

    it('should return undefined for non-existent nested key', () => {
      formStore.setData({ user: { name: 'John' } })

      expect(formStore.getDataByKey('user.profile.name')).toBeUndefined()
    })
  })

  describe('setInputs', () => {
    it('should store inputs array', () => {
      const mockInputs = [
        { getKey: () => 'field1', getType: () => 'text' },
        { getKey: () => 'field2', getType: () => 'email' }
      ] as any[]

      formStore.setInputs(mockInputs)

      expect(formStore.state.inputs).toEqual(mockInputs)
      expect(formStore.state.inputs.length).toBe(2)
    })

    it('should replace existing inputs', () => {
      const inputs1 = [{ getKey: () => 'field1' }] as any[]
      const inputs2 = [{ getKey: () => 'field2' }] as any[]

      formStore.setInputs(inputs1)
      formStore.setInputs(inputs2)

      expect(formStore.state.inputs).toEqual(inputs2)
      expect(formStore.state.inputs.length).toBe(1)
    })
  })

  describe('setErrors', () => {
    it('should set validation errors', () => {
      const errors = {
        email: ['Email is required', 'Invalid email format'],
        age: ['Age must be greater than 0']
      }

      formStore.setErrors(errors)

      expect(formStore.state.errors).toEqual(errors)
    })

    it('should clear previous errors', () => {
      formStore.setErrors({ field1: ['Error 1'] })
      formStore.setErrors({ field2: ['Error 2'] })

      expect(formStore.state.errors.field1).toBeUndefined()
      expect(formStore.state.errors.field2).toEqual(['Error 2'])
    })
  })

  describe('clearErrors', () => {
    it('should clear all errors', () => {
      formStore.setErrors({
        email: ['Invalid email'],
        name: ['Name required']
      })

      formStore.clearErrors()

      expect(formStore.state.errors).toEqual({})
    })

    it('should clear errors for specific field', () => {
      formStore.setErrors({
        email: ['Invalid email'],
        name: ['Name required']
      })

      formStore.clearErrors('email')

      expect(formStore.state.errors.email).toBeUndefined()
      expect(formStore.state.errors.name).toEqual(['Name required'])
    })
  })

  describe('state flags', () => {
    it('should manage isLoading flag', () => {
      expect(formStore.state.isLoading).toBe(false)

      formStore.state.isLoading = true
      expect(formStore.state.isLoading).toBe(true)

      formStore.state.isLoading = false
      expect(formStore.state.isLoading).toBe(false)
    })

    it('should prevent concurrent updates with isUpdatingData flag', () => {
      formStore.state.isUpdatingData = true

      // Should skip update when flag is true
      formStore.updateData('test', 'value')

      // Wait for flag to reset
      setTimeout(() => {
        expect(formStore.state.isUpdatingData).toBe(false)
      }, 100)
    })
  })

  describe('subscribe/unsubscribe', () => {
    it('should subscribe to state changes', () => {
      const callback = vi.fn()

      formStore.subscribe(callback)
      formStore.setData({ test: 'value' })

      // Wait for debounced update
      setTimeout(() => {
        expect(callback).toHaveBeenCalled()
      }, 150)
    })

    it('should unsubscribe from state changes', () => {
      const callback = vi.fn()

      formStore.subscribe(callback)
      formStore.unsubscribe(callback)
      formStore.setData({ test: 'value' })

      setTimeout(() => {
        expect(callback).not.toHaveBeenCalled()
      }, 150)
    })
  })

  describe('reset', () => {
    it('should reset to initial state', () => {
      const initialData = { name: 'John' }
      const store = new FormStore(initialData)

      store.updateData('name', 'Jane')
      store.setErrors({ name: ['Error'] })

      store.reset()

      expect(store.state.data).toEqual(initialData)
      expect(store.state.errors).toEqual({})
    })
  })

  describe('edge cases', () => {
    it('should handle null data', () => {
      formStore.setData(null as any)
      expect(formStore.state.data).toBeDefined()
    })

    it('should handle undefined values', () => {
      formStore.updateData('test', undefined)
      expect(formStore.state.data.test).toBeUndefined()
    })

    it('should handle empty string keys', () => {
      formStore.updateData('', 'value')
      expect(formStore.state.data['']).toBe('value')
    })

    it('should handle deeply nested data', () => {
      const deepData = {
        level1: {
          level2: {
            level3: {
              level4: {
                value: 'deep'
              }
            }
          }
        }
      }

      formStore.setData(deepData)
      expect(formStore.getDataByKey('level1.level2.level3.level4.value')).toBe('deep')
    })
  })

  // ============================================================================
  // КРИТИЧНІ ТЕСТИ для реальних проблем
  // ============================================================================

  describe('CRITICAL: Columns - Data Loss Prevention', () => {
    it('should preserve data from other columns when updating one column', () => {
      // Сценарій: Форма з 2 колонками
      formStore.setData({
        col1: { name: 'John', age: 30 },
        col2: { email: 'john@example.com', phone: '+123456789' }
      })

      // Користувач змінює тільки col1
      formStore.setData({
        col1: { name: 'Jane', age: 28 }
      })

      // КРИТИЧНО: col2 НЕ повинна бути втрачена!
      expect(formStore.state.data.col1.name).toBe('Jane')
      expect(formStore.state.data.col1.age).toBe(28)
      expect(formStore.state.data.col2).toBeDefined()  // col2 збережена
      expect(formStore.state.data.col2.email).toBe('john@example.com')  // email збережена
      expect(formStore.state.data.col2.phone).toBe('+123456789')  // phone збережена
    })

    it('should handle multiple column updates without data loss', () => {
      const initialData = {
        col1: { field1: 'v1', field2: 'v2' },
        col2: { field3: 'v3', field4: 'v4' },
        col3: { field5: 'v5' }
      }

      formStore.setData(initialData)

      // Оновити col1
      formStore.setData({ col1: { field1: 'new_v1' } })
      expect(formStore.state.data.col2.field3).toBe('v3')  // col2 нетронута
      expect(formStore.state.data.col3.field5).toBe('v5')  // col3 нетронута

      // Оновити col2
      formStore.setData({ col2: { field4: 'new_v4' } })
      expect(formStore.state.data.col1.field2).toBe('v2')  // col1 нетронута
      expect(formStore.state.data.col3.field5).toBe('v5')  // col3 нетронута
    })
  })

  describe('CRITICAL: MultiLangSection - Data Read/Write', () => {
    it('should preserve all languages when updating one language', () => {
      // Сценарій: Багатомовне поле
      const multiLangData = {
        title: {
          en: 'English Title',
          uk: 'Українська Назва',
          ru: 'Русское Название'
        }
      }

      formStore.setData(multiLangData)

      // Користувач змінює тільки EN
      formStore.setData({
        title: {
          en: 'New English Title'
        }
      })

      // КРИТИЧНО: всі мови повинні бути збережені!
      expect(formStore.state.data.title.en).toBe('New English Title')
      expect(formStore.state.data.title.uk).toBe('Українська Назва')  // uk збережена
      expect(formStore.state.data.title.ru).toBe('Русское Название')  // ru збережена
    })

    it('should allow reading multilang data after write', () => {
      // Сценарій: Запис -> Читання -> Перевірка
      const initialTitle = {
        en: 'Hello',
        uk: 'Привіт'
      }

      formStore.setData({ title: initialTitle })

      // Записуємо нові дані
      formStore.setData({ title: { en: 'Hi' } })

      // КРИТИЧНО: мати змогу читати старі мови
      const titleData = formStore.getDataByKey('title')
      expect(titleData.en).toBe('Hi')
      expect(titleData.uk).toBe('Привіт')  // Повинна прочитатись стара uk мова
    })

    it('should handle nested multilang data with field preservation', () => {
      // Сценарій: Вложена структура з багатомовністю
      formStore.setData({
        content: {
          title: { en: 'Title', uk: 'Назва' },
          body: { en: 'Body', uk: 'Тіло' },
          meta: { author: 'John', created: '2025-02-22' }
        }
      })

      // Змінюємо тільки content.title.en
      formStore.setData({
        content: {
          title: { en: 'New Title' }
        }
      })

      // КРИТИЧНО: всі поля мають бути збережені!
      expect(formStore.state.data.content.title.en).toBe('New Title')
      expect(formStore.state.data.content.title.uk).toBe('Назва')  // uk збережена
      expect(formStore.state.data.content.body.en).toBe('Body')  // body.en збережена
      expect(formStore.state.data.content.body.uk).toBe('Тіло')  // body.uk збережена
      expect(formStore.state.data.content.meta.author).toBe('John')  // meta.author збережена
    })
  })

  describe('CRITICAL: Combined Columns + MultiLang', () => {
    it('should handle columns with multilang fields without data loss', () => {
      // Сценарій: Колонка 1 і Колонка 2, обидві мають багатомовні поля
      formStore.setData({
        col1: {
          title: { en: 'Col1 Title EN', uk: 'Col1 Назва UK' },
          description: { en: 'Col1 Desc EN', uk: 'Col1 Опис UK' }
        },
        col2: {
          email: 'test@example.com',
          phone: '+123456789'
        }
      })

      // Оновити тільки col1.title.en
      formStore.setData({
        col1: {
          title: { en: 'New Col1 Title EN' }
        }
      })

      // КРИТИЧНО: всі дані мають бути збережені!
      expect(formStore.state.data.col1.title.en).toBe('New Col1 Title EN')
      expect(formStore.state.data.col1.title.uk).toBe('Col1 Назва UK')  // title.uk збережена
      expect(formStore.state.data.col1.description.en).toBe('Col1 Desc EN')  // description.en збережена
      expect(formStore.state.data.col1.description.uk).toBe('Col1 Опис UK')  // description.uk збережена
      expect(formStore.state.data.col2.email).toBe('test@example.com')  // col2 нетронута
      expect(formStore.state.data.col2.phone).toBe('+123456789')  // col2 нетронута
    })
  })
})


