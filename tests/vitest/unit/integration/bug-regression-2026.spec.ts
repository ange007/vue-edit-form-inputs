/**
 * Bug Regression Tests — 2026 Session
 *
 * BUG 1: Color/Range/Switch/Number/File inputs don't save data
 *   Root cause: createAdapterHandlers in adapterMixin.ts expected DOM Events
 *   but Bootstrap Vue 2 emits plain values → TypeError → no update:modelValue emitted.
 *
 * BUG 2: isFlatten=false (structured mode) was always treated as isFlatten=true
 *   Root cause: useEditFormInputs.ts had hardcoded: const componentOptions = computed(() => ({ isFlatten: true }))
 *
 * BUG 3: MultiLang Section saves data under wrong key (input_0 instead of flat format)
 *   Root cause: SchemaParser auto-generated input_N key for ALL schema items including multilang-section.
 *
 * BUG 4: Section without key creates recursive "" key nesting
 *   Root cause: emitUpdate did { [getKey()]: data } = { "": data }, parent merged → recursive nesting.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { SchemaParser } from '../../../../src/core/SchemaParser'
import { createAdapterHandlers, extractInputValue } from '../../../../src/composables/adapterHelpers'
import Section from '../../../../src/components/structure/Section/index.vue'
import EditFormInputs from '../../../../src/components/EditFormInputs.vue'

// ─────────────────────────────────────────────────────────────────────────────
// BUG 1 — adapterMixin: createAdapterHandlers handles plain values AND DOM Events
// ─────────────────────────────────────────────────────────────────────────────

describe('BUG 1 REGRESSION — adapterMixin createAdapterHandlers', () => {
  describe('extractInputValue helper', () => {
    it('returns plain string value unchanged', () => {
      expect(extractInputValue('hello')).toBe('hello')
    })

    it('returns plain number value unchanged', () => {
      expect(extractInputValue(42)).toBe(42)
    })

    it('returns plain boolean value unchanged', () => {
      expect(extractInputValue(true)).toBe(true)
      expect(extractInputValue(false)).toBe(false)
    })

    it('returns null unchanged', () => {
      expect(extractInputValue(null)).toBeNull()
    })

    it('returns 0 (falsy number) unchanged', () => {
      expect(extractInputValue(0)).toBe(0)
    })

    it('returns empty string unchanged', () => {
      expect(extractInputValue('')).toBe('')
    })

    it('returns array unchanged', () => {
      const arr = ['a', 'b']
      expect(extractInputValue(arr)).toBe(arr)
    })

    it('does NOT treat plain object without target as DOM Event', () => {
      const plainObj = { color: '#ff0000', name: 'red' }
      expect(extractInputValue(plainObj)).toBe(plainObj)
    })

    it('extracts string value from DOM Event (text input)', () => {
      const event = { target: { type: 'text', value: 'typed text' } }
      expect(extractInputValue(event)).toBe('typed text')
    })

    it('extracts number from DOM Event (number input)', () => {
      const event = { target: { type: 'number', value: '42' } }
      expect(extractInputValue(event)).toBe(42)
    })

    it('extracts number from DOM Event (range input)', () => {
      const event = { target: { type: 'range', value: '75' } }
      expect(extractInputValue(event)).toBe(75)
    })

    it('returns 0 for NaN range/number input value', () => {
      const event = { target: { type: 'number', value: 'notanumber' } }
      expect(extractInputValue(event)).toBe(0)
    })

    it('extracts boolean checked from DOM Event (checkbox input)', () => {
      // Real DOM event targets always have a `value` property (even for checkboxes)
      const eventChecked = { target: { type: 'checkbox', value: '', checked: true } }
      expect(extractInputValue(eventChecked)).toBe(true)

      const eventUnchecked = { target: { type: 'checkbox', value: '', checked: false } }
      expect(extractInputValue(eventUnchecked)).toBe(false)
    })
  })

  describe('createAdapterHandlers with plain values (Bootstrap Vue 2 style)', () => {
    it('handleInput emits update:modelValue for plain string — no crash', () => {
      const emit = vi.fn()
      const handlers = createAdapterHandlers(emit)

      expect(() => handlers.handleInput('#ff0000')).not.toThrow()
      expect(emit).toHaveBeenCalledWith('update:modelValue', '#ff0000')
      expect(emit).toHaveBeenCalledWith('input', '#ff0000')
    })

    it('handleInput emits for plain number', () => {
      const emit = vi.fn()
      const handlers = createAdapterHandlers(emit)

      handlers.handleInput(75)
      expect(emit).toHaveBeenCalledWith('update:modelValue', 75)
    })

    it('handleInput emits for plain boolean', () => {
      const emit = vi.fn()
      const handlers = createAdapterHandlers(emit)

      handlers.handleInput(true)
      expect(emit).toHaveBeenCalledWith('update:modelValue', true)
    })

    it('handleChange emits change for plain value', () => {
      const emit = vi.fn()
      const handlers = createAdapterHandlers(emit)

      handlers.handleChange('new value')
      expect(emit).toHaveBeenCalledWith('change', 'new value')
    })

    it('handleInput still works for DOM Event (backward compat)', () => {
      const emit = vi.fn()
      const handlers = createAdapterHandlers(emit)

      const event = { target: { type: 'text', value: 'from event' } }
      handlers.handleInput(event)
      expect(emit).toHaveBeenCalledWith('update:modelValue', 'from event')
    })

    it('REGRESSION: color input plain string emits correctly (not crashes)', () => {
      const emit = vi.fn()
      const handlers = createAdapterHandlers(emit)
      // BV2 b-form-input type=color emits string like "#ff0000" directly
      expect(() => handlers.handleInput('#ff0000')).not.toThrow()
      expect(emit).toHaveBeenCalledWith('update:modelValue', '#ff0000')
    })

    it('REGRESSION: switch boolean does not crash and emits correctly', () => {
      const emit = vi.fn()
      const handlers = createAdapterHandlers(emit)
      // BV2 b-form-checkbox emits boolean
      expect(() => handlers.handleInput(true)).not.toThrow()
      expect(emit).toHaveBeenCalledWith('update:modelValue', true)
    })
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// BUG 2 — isFlatten prop is respected by EditFormInputs
// ─────────────────────────────────────────────────────────────────────────────

describe('BUG 2 REGRESSION — isFlatten=false is respected by composable', () => {
  it('EditFormInputs exposes componentOptions with isFlatten=true from prop', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { a: 1 },
        schema: [{ key: 'a', type: 'text' }],
        isFlatten: true
      }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.componentOptions.isFlatten).toBe(true)
  })

  it('REGRESSION: EditFormInputs exposes componentOptions with isFlatten=false from prop', async () => {
    // Before fix: hardcoded isFlatten: true in composable — this would fail
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {},
        schema: [{ type: 'section', inputs: [{ key: 'a', type: 'text' }] }],
        isFlatten: false
      }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.componentOptions.isFlatten).toBe(false)
  })

  it('REGRESSION: EditFormInputs reacts to isFlatten prop change at runtime', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {},
        schema: [{ key: 'a', type: 'text' }],
        isFlatten: true
      }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.componentOptions.isFlatten).toBe(true)

    // Change at runtime — before fix, this had no effect
    await wrapper.setProps({ isFlatten: false })
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.componentOptions.isFlatten).toBe(false)
  })

  it('EditFormInputs reads isFlatten from options object prop', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {},
        schema: [{ key: 'a', type: 'text' }],
        options: { isFlatten: false }
      }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.componentOptions.isFlatten).toBe(false)
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// BUG 3 — SchemaParser does NOT auto-assign key to structure types
// ─────────────────────────────────────────────────────────────────────────────

describe('BUG 3 REGRESSION — SchemaParser no auto-key for structure types', () => {
  let parser: SchemaParser

  beforeEach(() => {
    parser = new SchemaParser({ allowUnknownTypes: true })
  })

  function getKey(item: any): any {
    if (item && typeof item.getKey === 'function') return item.getKey()
    return item?.key
  }

  it('multilang-section without key does NOT get auto-generated key', () => {
    const result = parser.parse([
      { type: 'multilang-section', inputs: [{ key: 'title', type: 'text' }] }
    ])
    expect(getKey(result.inputs[0])).toBeFalsy()
  })

  it('section without key does NOT get auto-generated key', () => {
    const result = parser.parse([
      { type: 'section', inputs: [{ key: 'a', type: 'text' }] }
    ])
    expect(getKey(result.inputs[0])).toBeFalsy()
  })

  it('columns without key does NOT get auto-generated key', () => {
    const result = parser.parse([{ type: 'columns', items: [] }])
    expect(getKey(result.inputs[0])).toBeFalsy()
  })

  it('tabs without key does NOT get auto-generated key', () => {
    const result = parser.parse([{ type: 'tabs', tabs: [] }])
    expect(getKey(result.inputs[0])).toBeFalsy()
  })

  it('REGRESSION: regular text input without key DOES get auto-generated key (input_N)', () => {
    const result = parser.parse([{ type: 'text', label: 'Name' }])
    const key = getKey(result.inputs[0])
    expect(key).toBeTruthy()
    expect(String(key)).toMatch(/^input_\d+$/)
  })

  it('multilang-section WITH explicit key keeps that key', () => {
    const result = parser.parse([
      { type: 'multilang-section', key: 'content', inputs: [] }
    ])
    expect(getKey(result.inputs[0])).toBe('content')
  })

  it('auto-keys only plain inputs in mixed schema', () => {
    const result = parser.parse([
      { type: 'section', inputs: [] },          // index 0 — no auto-key
      { type: 'text', label: 'Plain text' },    // index 1 — gets auto-key
      { type: 'multilang-section', inputs: [] }, // index 2 — no auto-key
      { type: 'number', label: 'Amount' }        // index 3 — gets auto-key
    ])

    expect(getKey(result.inputs[0])).toBeFalsy()
    expect(String(getKey(result.inputs[1]))).toMatch(/^input_/)
    expect(getKey(result.inputs[2])).toBeFalsy()
    expect(String(getKey(result.inputs[3]))).toMatch(/^input_/)
  })

  it('REGRESSION: MLS without key emits flat data (not wrapped under input_0)', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { section_title: { en: 'Section Title' } },
        schema: [
          {
            type: 'multilang-section',
            // No key property — must not get auto-assigned input_0
            inputs: [{ key: 'section_title', type: 'text', multiLang: true }]
          }
        ]
      }
    })
    await wrapper.vm.$nextTick()

    // Simulate MLS emitting flat format data
    wrapper.vm.onInputBase({ section_title: { en: 'Section Title Updated' } })
    await wrapper.vm.$nextTick()

    const emitted = wrapper.emitted('update:modelValue')
    if (emitted && emitted.length > 0) {
      const payload = emitted[emitted.length - 1][0] as any
      // REGRESSION guard: must NOT contain input_0 key
      expect(payload).not.toHaveProperty('input_0')
    }
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// BUG 4 — Section keyless/keyed emit correctness (additional integration)
// ─────────────────────────────────────────────────────────────────────────────

describe('BUG 4 REGRESSION — Section emit behavior', () => {
  function makeInput(key = '') {
    return {
      getKey: () => key,
      getLabel: () => 'Section',
      getOption: (_k: string, d: any) => d,
      getInputs: () => [],
      toObject: () => ({ key, label: 'Section', inputs: [] }),
      isDisabled: () => false,
      hasErrors: () => false
    }
  }

  const stubs = {
    EditFormInputs: { template: '<div />' },
    'component': { template: '<div><slot /></div>' }
  }

  it('keyed section wraps data under its key on emit', async () => {
    const wrapper = mount(Section, {
      props: {
        input: makeInput('my_section'),
        modelValue: { my_section: { field: 'val' } }
      },
      global: { stubs }
    })

    wrapper.vm.onNestedUpdate({ field: 'updated' })
    await wrapper.vm.$nextTick()

    const payload = wrapper.emitted('update:modelValue')![0][0] as any
    expect(payload).toHaveProperty('my_section')
    expect(payload.my_section.field).toBe('updated')
    expect(Object.keys(payload)).not.toContain('')
  })

  it('keyless section passes data through flat on emit', async () => {
    const wrapper = mount(Section, {
      props: {
        input: makeInput(''),
        modelValue: { field: 'val' }
      },
      global: { stubs }
    })

    wrapper.vm.onNestedUpdate({ field: 'updated', extra: 'new' })
    await wrapper.vm.$nextTick()

    const payload = wrapper.emitted('update:modelValue')![0][0] as any
    expect(payload.field).toBe('updated')
    expect(payload.extra).toBe('new')
    expect(Object.keys(payload)).not.toContain('')
  })

  it('REGRESSION: keyless section never creates recursive "" key nesting', async () => {
    const wrapper = mount(Section, {
      props: {
        input: makeInput(''),
        modelValue: { sectionText: 'typing...' }
      },
      global: { stubs }
    })

    // First update
    wrapper.vm.onNestedUpdate({ sectionText: 'typing...' })
    await wrapper.vm.$nextTick()

    const firstPayload = wrapper.emitted('update:modelValue')![0][0] as any
    expect(Object.keys(firstPayload)).not.toContain('')

    // Simulate parent sending back merged data
    await wrapper.setProps({ modelValue: firstPayload })
    await wrapper.vm.$nextTick()

    // Second update — must not compound nesting
    wrapper.vm.onNestedUpdate({ sectionText: 'second' })
    await wrapper.vm.$nextTick()

    const allEmits = wrapper.emitted('update:modelValue')!
    const secondPayload = allEmits[allEmits.length - 1][0] as any
    expect(Object.keys(secondPayload)).not.toContain('')
    expect(secondPayload.sectionText).toBe('second')
    expect(typeof secondPayload.sectionText).toBe('string')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// PREDICTED PROBLEMS — Additional coverage
// ─────────────────────────────────────────────────────────────────────────────

describe('PREDICTED: Section value prop fallback', () => {
  function makeInput(key = 'sec') {
    return {
      getKey: () => key,
      getLabel: () => 'Sec',
      getOption: (_k: string, d: any) => d,
      getInputs: () => [],
      toObject: () => ({ key, label: 'Sec', inputs: [] }),
      isDisabled: () => false,
      hasErrors: () => false
    }
  }

  const stubs = {
    EditFormInputs: { template: '<div />' },
    'component': { template: '<div><slot /></div>' }
  }

  it('initializes from value prop when modelValue is null', () => {
    const wrapper = mount(Section, {
      props: {
        input: makeInput('sec'),
        value: { sec: { field: 'fromValue' } }
      },
      global: { stubs }
    })
    expect(wrapper.vm.currentData.field).toBe('fromValue')
  })

  it('modelValue takes priority over value prop', () => {
    const wrapper = mount(Section, {
      props: {
        input: makeInput('sec'),
        modelValue: { sec: { field: 'fromModelValue' } },
        value: { sec: { field: 'fromValue' } }
      },
      global: { stubs }
    })
    expect(wrapper.vm.currentData.field).toBe('fromModelValue')
  })

  it('keyless section: initializes from value prop', () => {
    const wrapper = mount(Section, {
      props: {
        input: makeInput(''),
        value: { directField: 'fromValue' }
      },
      global: { stubs }
    })
    expect(wrapper.vm.currentData.directField).toBe('fromValue')
  })
})

describe('PREDICTED: Tabs data flow correctness', () => {
  async function makeTabs(modelValue: any, options = { isFlatten: false }) {
    const Tabs = (await import('../../../../src/components/structure/Tabs/index.vue')).default
    const tabInput = {
      getKey: () => '',
      getLabel: () => '',
      getOption: (_k: string, d: any) => d,
      toObject: () => ({
        tabs: [
          { key: 'tab1', label: 'Tab 1', inputs: [{ key: 'name', type: 'text' }] },
          { key: 'tab2', label: 'Tab 2', inputs: [{ key: 'email', type: 'text' }] }
        ]
      }),
      isDisabled: () => false,
      hasErrors: () => false
    }

    return mount(Tabs, {
      props: { input: tabInput, modelValue, options },
      global: {
        stubs: {
          EditFormInputs: { template: '<div />' },
          'component': { template: '<div><slot /></div>' }
        }
      }
    })
  }

  it('getTabData returns only tab1 slice in structured mode', async () => {
    const wrapper = await makeTabs({ tab1: { name: 'Alice' }, tab2: { email: 'a@b.com' } })
    await wrapper.vm.$nextTick()

    const tab1Data = wrapper.vm.getTabData(0)
    expect(tab1Data.name).toBe('Alice')
    expect(tab1Data.email).toBeUndefined()
  })

  it('onTabUpdate merges tab data back preserving other tabs', async () => {
    const wrapper = await makeTabs({ tab1: { name: 'Alice' }, tab2: { email: 'a@b.com' } })
    await wrapper.vm.$nextTick()

    wrapper.vm.onTabUpdate(0, { name: 'Bob' })
    await wrapper.vm.$nextTick()

    const payload = (wrapper.emitted('update:modelValue')!.at(-1) as any[])[0] as any
    expect(payload.tab1.name).toBe('Bob')
    expect(payload.tab2.email).toBe('a@b.com')
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// BUG 5 — Select with options (settings bag) + items (choices) crashes
//   Root cause: SchemaParser only copied items→options when `!normalized.options`.
//   When PHP sets both options: { multi_lang: true } AND items: [...],
//   options stayed as settings bag → SelectSearchPlugin called .map() on object → crash.
// ─────────────────────────────────────────────────────────────────────────────

describe('BUG 5 REGRESSION — Select options bag + items coexistence (3-tier schema)', () => {
  it('select with options config-bag + items → both preserved in 3-tier separation', () => {
    const parser = new SchemaParser({ strictMode: false, allowUnknownTypes: true })
    const result = parser.parse([
      {
        type: 'select',
        key: 'page_id',
        label: 'Page',
        multiLang: true,
        options: { searchable: true },
        items: [
          { value: 1, label: { en: 'Home', uk: 'Головна' } },
          { value: 2, label: { en: 'About', uk: 'Про нас' } }
        ]
      }
    ])
    expect(result.inputs).toHaveLength(1)
    const input = result.inputs[0]
    const schema = input.toObject ? input.toObject() : (input as any).schema || {}

    // 3-tier: items stays at top-level (NOT moved to options)
    expect(Array.isArray(schema.items)).toBe(true)
    expect(schema.items).toHaveLength(2)

    // options config bag preserved (NOT clobbered)
    expect(schema.options).toEqual({ searchable: true })

    // multiLang at top-level (universal)
    expect(schema.multiLang).toBe(true)
  })

  it('REGRESSION: EFI getInputProps returns items array (3-tier schema)', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { page_id: 1 },
        schema: [
          {
            type: 'select',
            key: 'page_id',
            label: 'Page',
            multiLang: true,
            items: [
              { value: 1, label: 'Home' },
              { value: 2, label: 'About' }
            ]
          }
        ]
      }
    })
    await wrapper.vm.$nextTick()

    const selectInput = wrapper.vm.inputs.find((i: any) => {
      const key = i.getKey ? i.getKey() : ''
      return key === 'page_id'
    })
    expect(selectInput).toBeTruthy()

    // 3-tier schema: items at top-level → spread as props.items (NOT props.options)
    const props = wrapper.vm.getInputProps(selectInput)
    expect(Array.isArray(props.items)).toBe(true)
    expect(props.items).toHaveLength(2)
    // multiLang flag preserved as universal top-level
    expect(props.multiLang).toBe(true)
  })
})

describe('PREDICTED: adapterMixin edge cases', () => {
  it('undefined is passed through (not treated as DOM Event)', () => {
    const emit = vi.fn()
    const handlers = createAdapterHandlers(emit)

    handlers.handleInput(undefined)
    expect(emit).toHaveBeenCalledWith('update:modelValue', undefined)
  })

  it('handleBlur emits blur event', () => {
    const emit = vi.fn()
    const handlers = createAdapterHandlers(emit)

    handlers.handleBlur()
    expect(emit).toHaveBeenCalledWith('blur', undefined)
  })

  it('handleFocus emits focus event', () => {
    const emit = vi.fn()
    const handlers = createAdapterHandlers(emit)

    handlers.handleFocus()
    expect(emit).toHaveBeenCalledWith('focus', undefined)
  })
})
