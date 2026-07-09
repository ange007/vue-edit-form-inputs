import { describe, it, expect } from 'vitest'
import {
  baseAdapterProps,
  baseAdapterEmits,
  extractInputValue,
  createAdapterHandlers
} from '../../../../src/composables/adapterHelpers'

describe('baseAdapterProps', () => {
  it('defines modelValue prop', () => {
    expect(baseAdapterProps.modelValue).toBeDefined()
  })

  it('defines disabled prop as Boolean', () => {
    expect(baseAdapterProps.disabled?.type).toBe(Boolean)
  })

  it('defines readonly prop as Boolean', () => {
    expect(baseAdapterProps.readonly?.type).toBe(Boolean)
  })

  it('defines errorMessage prop', () => {
    expect(baseAdapterProps.errorMessage).toBeDefined()
  })
})

describe('baseAdapterEmits', () => {
  it('includes update:modelValue', () => {
    expect(baseAdapterEmits).toContain('update:modelValue')
  })

  it('includes change', () => {
    expect(baseAdapterEmits).toContain('change')
  })
})

describe('extractInputValue', () => {
  it('extracts value from DOM Event', () => {
    const el = document.createElement('input')
    el.value = 'hello'
    const event = new Event('input')
    Object.defineProperty(event, 'target', { value: el })
    expect(extractInputValue(event)).toBe('hello')
  })

  it('returns non-Event value as-is (primitive)', () => {
    expect(extractInputValue('raw string')).toBe('raw string')
  })

  it('returns non-Event number as-is', () => {
    expect(extractInputValue(42)).toBe(42)
  })

  it('returns non-Event boolean as-is', () => {
    expect(extractInputValue(true)).toBe(true)
  })

  it('returns null as-is', () => {
    expect(extractInputValue(null)).toBeNull()
  })
})

describe('createAdapterHandlers', () => {
  it('handleInput emits update:modelValue with extracted value', () => {
    const emitted: any[] = []
    const emit = (event: string, value: any) => emitted.push({ event, value })
    const handlers = createAdapterHandlers(emit)
    handlers.handleInput('test')
    expect(emitted).toContainEqual({ event: 'update:modelValue', value: 'test' })
  })

  it('handleChange emits change event', () => {
    const emitted: any[] = []
    const emit = (event: string, value: any) => emitted.push({ event, value })
    const handlers = createAdapterHandlers(emit)
    handlers.handleChange('changed')
    expect(emitted).toContainEqual({ event: 'change', value: 'changed' })
  })

  it('handleInput extracts value from DOM Event', () => {
    const el = document.createElement('input')
    el.value = 'typed'
    const event = new Event('input')
    Object.defineProperty(event, 'target', { value: el })

    const emitted: any[] = []
    const emit = (ev: string, val: any) => emitted.push({ ev, val })
    const handlers = createAdapterHandlers(emit)
    handlers.handleInput(event)
    expect(emitted[0].val).toBe('typed')
  })
})
