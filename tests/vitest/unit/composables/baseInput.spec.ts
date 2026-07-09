import { describe, it, expect, vi } from 'vitest'
import {
  baseInputProps,
  baseInputEmits,
  generateInputId,
  createBaseInputHandlers
} from '../../../../src/composables/baseInput'

describe('baseInputProps', () => {
  it('defines modelValue prop', () => {
    expect(baseInputProps.modelValue).toBeDefined()
    expect(baseInputProps.modelValue.default).toBeNull()
  })

  it('defines label prop with empty string default', () => {
    expect(baseInputProps.label.default).toBe('')
  })

  it('defines disabled prop as Boolean defaulting to false', () => {
    expect(baseInputProps.disabled.type).toBe(Boolean)
    expect(baseInputProps.disabled.default).toBe(false)
  })

  it('defines readonly prop as Boolean defaulting to false', () => {
    expect(baseInputProps.readonly.type).toBe(Boolean)
    expect(baseInputProps.readonly.default).toBe(false)
  })

  it('defines required prop as Boolean defaulting to false', () => {
    expect(baseInputProps.required.type).toBe(Boolean)
    expect(baseInputProps.required.default).toBe(false)
  })

  it('defines adapter prop with "native" default', () => {
    expect(baseInputProps.adapter.default).toBe('native')
  })

  it('defines placeholder prop with empty string default', () => {
    expect(baseInputProps.placeholder.default).toBe('')
  })

  it('defines errorMessage prop', () => {
    expect(baseInputProps.errorMessage).toBeDefined()
  })

  it('defines name prop', () => {
    expect(baseInputProps.name).toBeDefined()
  })
})

describe('baseInputEmits', () => {
  it('includes update:modelValue', () => {
    expect(baseInputEmits).toContain('update:modelValue')
  })

  it('includes change', () => {
    expect(baseInputEmits).toContain('change')
  })

  it('includes input', () => {
    expect(baseInputEmits).toContain('input')
  })

  it('includes blur', () => {
    expect(baseInputEmits).toContain('blur')
  })

  it('includes focus', () => {
    expect(baseInputEmits).toContain('focus')
  })

  it('includes error', () => {
    expect(baseInputEmits).toContain('error')
  })
})

describe('generateInputId', () => {
  it('returns a string', () => {
    expect(typeof generateInputId()).toBe('string')
  })

  it('starts with "input-" by default', () => {
    expect(generateInputId()).toMatch(/^input-/)
  })

  it('uses custom prefix when provided', () => {
    expect(generateInputId('my-field')).toMatch(/^my-field-/)
  })

  it('generates unique IDs each call', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateInputId()))
    expect(ids.size).toBe(100)
  })
})

describe('createBaseInputHandlers', () => {
  it('handleInput emits update:modelValue and input', () => {
    const emit = vi.fn()
    const handlers = createBaseInputHandlers(emit)
    handlers.handleInput('test value')
    expect(emit).toHaveBeenCalledWith('update:modelValue', 'test value')
    expect(emit).toHaveBeenCalledWith('input', 'test value')
  })

  it('handleChange emits change', () => {
    const emit = vi.fn()
    const handlers = createBaseInputHandlers(emit)
    handlers.handleChange('change value')
    expect(emit).toHaveBeenCalledWith('change', 'change value')
  })

  it('handleBlur emits blur', () => {
    const emit = vi.fn()
    const handlers = createBaseInputHandlers(emit)
    const event = new Event('blur')
    handlers.handleBlur(event)
    expect(emit).toHaveBeenCalledWith('blur', event)
  })

  it('handleFocus emits focus', () => {
    const emit = vi.fn()
    const handlers = createBaseInputHandlers(emit)
    const event = new Event('focus')
    handlers.handleFocus(event)
    expect(emit).toHaveBeenCalledWith('focus', event)
  })

  it('handleError emits error', () => {
    const emit = vi.fn()
    const handlers = createBaseInputHandlers(emit)
    handlers.handleError('something went wrong')
    expect(emit).toHaveBeenCalledWith('error', 'something went wrong')
  })
})
