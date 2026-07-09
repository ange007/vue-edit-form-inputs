const { FormStore } = require('../../src/core/FormStore.ts')
const { reactive, isVue3 } = require('vue-demi')

console.log('=== Debug Test ===')
console.log('isVue3:', isVue3)
console.log('reactive type:', typeof reactive)

try {
  const testState = reactive({ test: 'value' })
  console.log('Test reactive state:', testState)
  console.log('Test reactive state.test:', testState?.test)
} catch (e) {
  console.error('Error creating reactive state:', e.message)
}

try {
  console.log('\nCreating FormStore...')
  const store = new FormStore()
  console.log('FormStore instance:', !!store)
  console.log('FormStore.state:', store?.state)
  console.log('FormStore.state type:', typeof store?.state)

  if (store?.state) {
    console.log('FormStore.state.data:', store.state.data)
  } else {
    console.error('ERROR: FormStore.state is undefined!')
  }
} catch (e) {
  console.error('Error creating FormStore:', e.message)
  console.error('Stack:', e.stack)
}
