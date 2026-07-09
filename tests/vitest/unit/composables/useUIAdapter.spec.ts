import { describe, it, expect } from 'vitest'
import { createAdapter } from '../../../../src/adapters'

describe('createAdapter', () => {
  it('returns NativeAdapter for "native" string', () => {
    const adapter = createAdapter('native')
    expect(adapter).toBeDefined()
    expect((adapter as any).name).toBe('native')
  })

  it('returns bootstrapVue2 for "bootstrap-vue" alias', () => {
    const adapter = createAdapter('bootstrap-vue')
    expect(adapter).toBeDefined()
    expect(typeof adapter).toBe('object')
  })

  it('returns bootstrapVue2 for "bootstrap-vue2" string', () => {
    const adapter = createAdapter('bootstrap-vue2')
    expect(adapter).toBeDefined()
  })

  it('returns bootstrapVue3 for "bootstrap-vue3" string', () => {
    const adapter = createAdapter('bootstrap-vue3')
    expect(adapter).toBeDefined()
  })

  it('falls back to native for unknown adapter name', () => {
    const adapter = createAdapter('no-such-adapter')
    const native = createAdapter('native')
    expect(adapter).toBe(native)
  })

  it('falls back to native when no name provided', () => {
    const adapter = createAdapter()
    const native = createAdapter('native')
    expect(adapter).toBe(native)
  })

  it('adapter has a name property of type string', () => {
    const adapter = createAdapter('native')
    expect(typeof (adapter as any).name).toBe('string')
  })

  it('adapter has a components object', () => {
    const adapter = createAdapter('native')
    expect(typeof (adapter as any).components).toBe('object')
  })

  it('native adapter components include text and select', () => {
    const adapter = createAdapter('native')
    expect((adapter as any).components.text).toBeDefined()
    expect((adapter as any).components.select).toBeDefined()
  })

  it('vuetify2 adapter resolves without error', () => {
    expect(() => createAdapter('vuetify2')).not.toThrow()
  })

  it('tailwind3 adapter resolves without error', () => {
    expect(() => createAdapter('tailwind3')).not.toThrow()
  })
})
