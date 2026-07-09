// @vitest-environment jsdom
/**
 * Vue 2 Integration Tests
 *
 * These tests verify that the core modules work correctly with Vue 2.
 * The EditFormInputs component itself uses Vue 3 SFC syntax, but all
 * core modules (SchemaParser, FormStore, ValidationEngine, InputFactory)
 * are pure TypeScript and work with both Vue 2 and Vue 3.
 *
 * Run with: npm run test:vitest:vue2
 */
import { describe, it, expect } from 'vitest'
import { createSchemaParser } from '../../../../src/core/SchemaParser'
import { FormStore } from '../../../../src/core/FormStore'
import { ValidationEngine } from '../../../../src/core/ValidationEngine'
import { InputFactory } from '../../../../src/core/InputFactory'

describe('EditFormInputs - Vue 2 Integration', () => {
  describe('Core Integration', () => {
    it('should create and configure SchemaParser', () => {
      const schemaParser = createSchemaParser({
        language: 'uk',
        isMultiLang: true,
        strictMode: false,
        allowUnknownTypes: true,
      })

      expect(schemaParser).toBeDefined()
      expect(schemaParser.parse).toBeDefined()
    })

    it('should parse simple schema', () => {
      const schemaParser = createSchemaParser()
      const schema = [
        { type: 'text', key: 'username', label: 'Username' },
        { type: 'email', key: 'email', label: 'Email' },
        { type: 'checkbox', key: 'agree', label: 'I agree' }
      ]

      const result = schemaParser.parse(schema)

      expect(result.inputs).toHaveLength(3)
      expect(result.errors).toHaveLength(0)
    })

    it('should parse nested schema with sections', () => {
      const schemaParser = createSchemaParser()
      const schema = [
        {
          type: 'section',
          key: 'personal',
          label: 'Personal Info',
          children: [
            { type: 'text', key: 'name', label: 'Name' },
            { type: 'number', key: 'age', label: 'Age' }
          ]
        }
      ]

      const result = schemaParser.parse(schema)

      expect(result.inputs).toHaveLength(1)
      expect(result.inputs[0].getType()).toBe('section')
    })

    it('should manage form data with FormStore', () => {
      const formStore = new FormStore({ name: 'John', age: 30 })

      // getData() returns full data object
      expect(formStore.getData()).toEqual({ name: 'John', age: 30 })

      // updateData updates a single field
      formStore.updateData('name', 'Jane')
      const updatedData = formStore.getData()
      expect(updatedData.name).toBe('Jane')
      expect(updatedData.age).toBe(30)

      // setData deep-merges (preserves multilang structures).
      // New keys are added, existing keys updated, old keys preserved.
      formStore.setData({ name: 'Bob', email: 'bob@test.com' })
      const merged = formStore.getData()
      expect(merged.name).toBe('Bob')
      expect(merged.email).toBe('bob@test.com')
      expect(merged.age).toBe(30) // preserved by merge
    })

    it('should validate data with ValidationEngine', async () => {
      const validationEngine = new ValidationEngine()

      // Check that rules are registered
      expect(validationEngine.hasRule('required')).toBe(true)
      expect(validationEngine.hasRule('email')).toBe(true)

      // Register custom rule - registerRule(name, validator, message, options)
      validationEngine.registerRule(
        'customMin',
        (value: any, params?: any[]) => Number(value) >= Number(params?.[0] || 0),
        'Value must be at least {0}'
      )

      expect(validationEngine.hasRule('customMin')).toBe(true)

      // Test required validation - validateValue expects ValidationRule[] objects and returns {valid, errors}
      const requiredResult = await validationEngine.validateValue('', [{ name: 'required' }])
      expect(requiredResult.valid).toBe(false)

      const validResult = await validationEngine.validateValue('test', [{ name: 'required' }])
      expect(validResult.valid).toBe(true)

      // Test email validation
      const invalidEmail = await validationEngine.validateValue('invalid', [{ name: 'email' }])
      expect(invalidEmail.valid).toBe(false)

      const validEmail = await validationEngine.validateValue('test@example.com', [{ name: 'email' }])
      expect(validEmail.valid).toBe(true)
    })

    it('should create inputs with InputFactory', () => {
      const inputFactory = new InputFactory()

      expect(inputFactory.hasInputType('text')).toBe(true)
      expect(inputFactory.hasInputType('select')).toBe(true)
      expect(inputFactory.hasInputType('checkbox')).toBe(true)
      expect(inputFactory.hasInputType('section')).toBe(true)

      const textInput = inputFactory.createInputSync({ type: 'text', key: 'name', label: 'Name' })
      expect(textInput).toBeDefined()
      expect(textInput?.getType()).toBe('text')
      expect(textInput?.getKey()).toBe('name')
    })

    it('should handle multi-language configuration', () => {
      const schemaParser = createSchemaParser({
        language: 'uk',
        isMultiLang: true
      })

      const schema = [
        {
          type: 'text',
          key: 'title',
          label: { en: 'Title', uk: 'Заголовок' }
        }
      ]

      const result = schemaParser.parse(schema)
      expect(result.inputs).toHaveLength(1)
    })

    it('should handle flatten and structured data modes', () => {
      // Flatten mode - stores dotted keys as-is in the data object
      const flatStore = new FormStore()
      flatStore.setData({ 'user.name': 'John', 'user.email': 'john@test.com' })
      const flatData = flatStore.getData()
      expect(flatData['user.name']).toBe('John')
      expect(flatData['user.email']).toBe('john@test.com')

      // Structured mode - nested object (fresh store to avoid merge contamination)
      const nestedStore = new FormStore()
      nestedStore.setData({ user: { name: 'Jane', email: 'jane@test.com' } })
      expect(nestedStore.getData()).toEqual({ user: { name: 'Jane', email: 'jane@test.com' } })
    })

    it('should parse schema with validation rules', () => {
      const schemaParser = createSchemaParser()
      const schema = [
        {
          type: 'text',
          key: 'email',
          label: 'Email',
          // Use rules array format which is supported by TBaseFormInputSchema
          rules: [{ name: 'required' }, { name: 'email' }]
        }
      ] as any[]

      const result = schemaParser.parse(schema)
      expect(result.inputs).toHaveLength(1)

      const input = result.inputs[0]
      expect(input.getValidationRules).toBeDefined()
    })

    it('should handle conditional visibility', () => {
      const schemaParser = createSchemaParser({ conditionalFields: true })
      const schema = [
        { type: 'checkbox', key: 'showExtra', label: 'Show extra fields' },
        {
          type: 'text',
          key: 'extraField',
          label: 'Extra',
          condition: { field: 'showExtra', operator: 'equals' as const, value: true }
        }
      ]

      const result = schemaParser.parse(schema)
      expect(result.inputs).toHaveLength(2)

      const extraInput = result.inputs[1]
      // Check that the input has condition stored
      expect(extraInput.hasCondition()).toBe(true)
      expect(extraInput.getCondition()).toBeDefined()
    })
  })
})
