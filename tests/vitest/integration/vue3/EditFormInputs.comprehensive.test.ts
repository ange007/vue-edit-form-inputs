// @vitest-environment jsdom
import { shallowMount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import EditFormInputs from '../../../../src/components/EditFormInputs.vue'

function waitAll(wrapper: any) {
  return Promise.resolve()
    .then(() => wrapper.vm.$nextTick())
    .then(() => new Promise(resolve => setTimeout(resolve, 50)))
}

const globalStubs = {
  TextInput: true,
  TextareaInput: true,
  CheckboxInput: true,
  SelectInput: true,
  RadioInput: true,
  NumberInput: true,
  RangeInput: true,
  DateInput: true,
  TimeInput: true,
  FileInput: true,
  TagsInput: true,
  RichTextInput: true,
  ColorInput: true,
  SwitchInput: true,
  ButtonInput: true,
  MapInput: true,
  ImageInput: true,
  CodeInput: true,
  EditorInput: true,
  CheckboxGroupInput: true,
  SpinNumberInput: true,
  Section: true,
  Columns: true,
  Tabs: true,
  List: true,
  SwitchSection: true,
  MultiLangSection: true,
}

describe('EditFormInputs - Comprehensive Vue 3 Tests', () => {

  describe('Data Initialization', () => {
    it('should initialize with empty currentData when no modelValue provided', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [{ type: 'text', key: 'name', label: 'Name' }],
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.currentData).toBeDefined()
    })

    it('should initialize with provided modelValue', async () => {
      const initialData = {
        name: 'John',
        email: 'john@example.com',
        age: 25
      }

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          modelValue: initialData,
          schema: [
            { type: 'text', key: 'name', label: 'Name' },
            { type: 'email', key: 'email', label: 'Email' },
            { type: 'number', key: 'age', label: 'Age' },
          ],
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.currentData).toEqual(initialData)
    })

    it('should handle deeply nested initial data', async () => {
      const nestedData = {
        user: {
          profile: {
            name: 'Alice',
            settings: {
              theme: 'dark'
            }
          }
        }
      }

      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          modelValue: nestedData,
          schema: [
            { type: 'text', key: 'user.profile.name', label: 'Name' }
          ],
          options: { isFlatten: false }
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.currentData.user).toBeDefined()
      expect(wrapper.vm.currentData.user.profile).toBeDefined()
      expect(wrapper.vm.currentData.user.profile.name).toBe('Alice')
    })
  })

  describe('Schema Parsing', () => {
    it('should parse simple schema', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            { type: 'text', key: 'field1', label: 'Field 1' },
            { type: 'email', key: 'field2', label: 'Field 2' }
          ]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
      expect(wrapper.vm.inputs.length).toBeGreaterThan(0)
    })

    it('should handle schema with validation rules', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            {
              type: 'email',
              key: 'email',
              label: 'Email',
              rules: ['required', 'email']
            }
          ]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
      expect(wrapper.vm.inputs.length).toBeGreaterThan(0)
    })
  })

  describe('Nested Structures', () => {
    it('should handle section structure', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            {
              type: 'section',
              key: 'personal',
              label: 'Personal Info',
              inputs: [
                { type: 'text', key: 'firstName', label: 'First Name' },
                { type: 'text', key: 'lastName', label: 'Last Name' }
              ]
            }
          ]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
      expect(wrapper.vm.inputs.length).toBeGreaterThan(0)
    })

    it('should handle columns structure', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            {
              type: 'columns',
              columns: [
                [{ type: 'text', key: 'col1', label: 'Column 1' }],
                [{ type: 'text', key: 'col2', label: 'Column 2' }]
              ]
            }
          ]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
    })

    it('should handle tabs structure', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            {
              type: 'tabs',
              tabs: [
                {
                  key: 'tab1',
                  label: 'Tab 1',
                  structure: [
                    { type: 'text', key: 'field1', label: 'Field 1' }
                  ]
                },
                {
                  key: 'tab2',
                  label: 'Tab 2',
                  structure: [
                    { type: 'text', key: 'field2', label: 'Field 2' }
                  ]
                }
              ]
            }
          ]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
    })
  })

  describe('Data Updates', () => {
    it('should update currentData on input change', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [{ type: 'text', key: 'username', label: 'Username' }],
          options: { isFlatten: true }
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      const input = wrapper.vm.inputs[0]
      wrapper.vm.onInput('NewValue', input, 0)

      await waitAll(wrapper)
      await new Promise(resolve => setTimeout(resolve, 200))

      expect(wrapper.vm.currentData.username).toBe('NewValue')
    })

    it('should emit update:modelValue on change', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [{ type: 'text', key: 'name', label: 'Name' }]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      const input = wrapper.vm.inputs[0]
      wrapper.vm.onInput('Updated', input, 0)

      await waitAll(wrapper)
      await new Promise(resolve => setTimeout(resolve, 200))

      const emitted = wrapper.emitted('update:modelValue')
      expect(emitted).toBeTruthy()
      expect(emitted[0][0].name).toBe('Updated')
    })
  })

  describe('Options', () => {
    it('should respect isFlatten option', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [{ type: 'text', key: 'field', label: 'Field' }],
          options: { isFlatten: true }
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.componentOptions.isFlatten).toBe(true)
    })

    it('should handle isMultiLang option', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            {
              type: 'text',
              key: 'title',
              label: { en: 'Title', uk: 'Назва' }
            }
          ],
          options: { isMultiLang: true }
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty schema', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: []
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
      expect(wrapper.vm.inputs.length).toBe(0)
    })

    it('should handle schema with missing keys', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          schema: [
            { type: 'text', label: 'No Key Field' }
          ]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.inputs).toBeDefined()
      expect(wrapper.vm.inputs.length).toBeGreaterThan(0)
    })

    it('should handle null modelValue', async () => {
      const wrapper = shallowMount(EditFormInputs as any, {
        props: {
          modelValue: null,
          schema: [{ type: 'text', key: 'field', label: 'Field' }]
        },
        global: { stubs: globalStubs }
      })

      await waitAll(wrapper)

      expect(wrapper.vm.currentData).toBeDefined()
    })
  })
})
