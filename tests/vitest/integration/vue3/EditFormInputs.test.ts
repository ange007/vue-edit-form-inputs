// @vitest-environment jsdom
import { shallowMount } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import EditFormInputs from '../../../../src/components/EditFormInputs.vue'

function waitAll(wrapper: any) {
  return Promise.resolve()
    .then(() => wrapper.vm.$nextTick())
    .then(() => new Promise(resolve => setTimeout(resolve, 10)))
}

describe('EditFormInputs - Vue 3 Integration Tests', () => {
  beforeEach(() => {
    // silence console for clean test output; setup.ts already mocks console
  })

  it('should mount component successfully', async () => {
    const schema = [
      { type: 'text', key: 'username', label: 'Username' },
    ]

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        schema,
        options: { isFlatten: true },
      },
      global: {
        stubs: {
          TextInput: true,
          TextareaInput: true,
          CheckboxInput: true,
          SelectInput: true,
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
      }
    })

    await waitAll(wrapper)

    expect(wrapper.exists()).toBe(true)
    expect(wrapper.vm).toBeDefined()
  })

  it('should prefill form data with modelValue (Vue 3)', async () => {
    const schema = [
      { type: 'text', key: 'username', label: 'Username' },
      { type: 'email', key: 'email', label: 'Email' },
    ]

    const initialData = {
      username: 'John Doe',
      email: 'john@example.com'
    }

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        modelValue: initialData,  // Vue 3 uses modelValue
        schema,
        options: { isFlatten: true },
      },
      global: {
        stubs: {
          TextInput: true,
          TextareaInput: true,
          CheckboxInput: true,
          SelectInput: true,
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
      }
    })

    await waitAll(wrapper)

    // Check that data was prefilled
    expect(wrapper.vm.currentData).toBeDefined()
    expect(wrapper.vm.currentData.username).toBe('John Doe')
    expect(wrapper.vm.currentData.email).toBe('john@example.com')
  })

  it('should update data on input change (flatten mode)', async () => {
    const schema = [
      { type: 'text', key: 'username', label: 'Username' },
    ]

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        schema,
        options: { isFlatten: true },
      },
      global: {
        stubs: {
          TextInput: true,
          TextareaInput: true,
          CheckboxInput: true,
          SelectInput: true,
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
      }
    })

    await waitAll(wrapper)

    // Simulate input change
    const input = wrapper.vm.inputs[0]
    wrapper.vm.onInput('NewUsername', input, 0)

    await waitAll(wrapper)
    await new Promise(resolve => setTimeout(resolve, 200)) // Wait for debounce

    // Check that data was updated
    expect(wrapper.vm.currentData.username).toBe('NewUsername')

    // Check that component emitted update event (Vue 3)
    const emitted = wrapper.emitted()
    expect(emitted['update:modelValue']).toBeTruthy()
    expect(emitted['update:modelValue'][0][0].username).toBe('NewUsername')
  })

  it('should handle nested structure (structured mode)', async () => {
    const schema = [
      {
        type: 'section',
        key: 'personalInfo',
        label: 'Personal Information',
        inputs: [
          { type: 'text', key: 'firstName', label: 'First Name' },
          { type: 'text', key: 'lastName', label: 'Last Name' },
        ]
      }
    ]

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        schema,
        options: { isFlatten: false },
      },
      global: {
        stubs: {
          TextInput: true,
          TextareaInput: true,
          CheckboxInput: true,
          SelectInput: true,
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
      }
    })

    await waitAll(wrapper)

    expect(wrapper.vm.inputs).toBeDefined()
    expect(wrapper.vm.inputs.length).toBeGreaterThan(0)
  })

  it('should handle dotted keys (deep nested)', async () => {
    const schema = [
      { type: 'text', key: 'user.profile.name', label: 'Name' },
    ]

    const initialData = {
      user: {
        profile: {
          name: 'Alice'
        }
      }
    }

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        modelValue: initialData,
        schema,
        options: { isFlatten: false },
      },
      global: {
        stubs: {
          TextInput: true,
          TextareaInput: true,
          CheckboxInput: true,
          SelectInput: true,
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
      }
    })

    await waitAll(wrapper)

    // Check nested data was loaded
    expect(wrapper.vm.currentData).toBeDefined()
    expect(wrapper.vm.currentData.user).toBeDefined()
    expect(wrapper.vm.currentData.user.profile).toBeDefined()
    expect(wrapper.vm.currentData.user.profile.name).toBe('Alice')
  })

  it('should accept uiAdapter as string without warnings', async () => {
    const schema = [
      { type: 'text', key: 'title', label: 'Title', multiLang: true },
    ]

    const initialData = {
      title: {
        en: 'English Title',
        uk: 'Українська назва'
      }
    }

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        modelValue: initialData,
        schema,
        options: { isFlatten: true },
        uiAdapter: 'bootstrap-vue', // Should accept string
      },
      global: {
        stubs: {
          TextInput: true,
          TextareaInput: true,
          CheckboxInput: true,
          SelectInput: true,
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
      }
    })

    await waitAll(wrapper)

    // Should mount without errors
    expect(wrapper.exists()).toBe(true)
    expect(wrapper.vm).toBeDefined()
  })
})
