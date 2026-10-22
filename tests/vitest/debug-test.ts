import { describe, it, expect } from 'vitest'
// `String(version).startsWith('3')` was REMOVED from Vue's exports (it was a vue-demi-era shim); on 3.5 importing it
// yields `undefined`, which is what made this test fail with `expected undefined to be true` —
// an assertion about a removed API, not about the package.
import { reactive, version } from 'vue'
import { FormStore } from '../../src/core/FormStore'

describe('Debug Test', () => {
  it('should check vue-demi', () => {
    console.log('isVue3:', String(version).startsWith('3'))
    console.log('reactive:', typeof reactive)

    const state = reactive({ test: 'value' })
    console.log('reactive state:', state)
    console.log('state.test:', state.test)

    expect(String(version).startsWith('3')).toBe(true)
    expect(state).toBeDefined()
    expect(state.test).toBe('value')
  })

  it('should create FormStore', () => {
    console.log('Creating FormStore...')
    const store = new FormStore()
    console.log('FormStore created:', store)
    console.log('FormStore.state:', store.state)
    console.log('typeof FormStore.state:', typeof store.state)

    expect(store).toBeInstanceOf(FormStore)
    expect(store.state).toBeDefined()
  })
})
