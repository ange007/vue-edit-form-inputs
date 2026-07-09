import { describe, it, expect } from 'vitest'
import { reactive, isVue3 } from 'vue-demi'
import { FormStore } from '../../src/core/FormStore'

describe('Debug Test', () => {
  it('should check vue-demi', () => {
    console.log('isVue3:', isVue3)
    console.log('reactive:', typeof reactive)

    const state = reactive({ test: 'value' })
    console.log('reactive state:', state)
    console.log('state.test:', state.test)

    expect(isVue3).toBe(true)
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
