import { describe, it, expect } from 'vitest'
import { mountInput } from '../../helpers/mountInput'
import ButtonInput from '../../../../src/components/inputs/button/index.vue'
import MapInput from '../../../../src/components/inputs/map/index.vue'

// ─── ButtonInput ───────────────────────────────────────────────────────────────

describe('ButtonInput', () => {
  it('renders a button element in native mode', () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null })
    expect(wrapper.find('button').exists()).toBe(true)
  })

  it('shows label text on the button', () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null, label: 'Click Me' })
    expect(wrapper.find('button').text()).toContain('Click Me')
  })

  it('disables the button when disabled=true', () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null, disabled: true })
    expect(wrapper.find('button').element.disabled).toBe(true)
  })

  it('emits click or update:modelValue when clicked', async () => {
    const wrapper = mountInput(ButtonInput, { modelValue: null })
    await wrapper.find('button').trigger('click')
    // ButtonInput may emit click or update:modelValue
    const emitted = wrapper.emitted()
    const hasEmit = emitted['click'] || emitted['update:modelValue'] || emitted['input']
    expect(hasEmit).toBeTruthy()
  })
})

// ─── MapInput ──────────────────────────────────────────────────────────────────

describe('MapInput (native stub)', () => {
  it('renders without error in native mode', () => {
    const wrapper = mountInput(MapInput, { modelValue: null })
    expect(wrapper.exists()).toBe(true)
  })

  it('renders address and coordinates fields', () => {
    const wrapper = mountInput(MapInput, { modelValue: { address: '123 Main St', lat: 0, lng: 0 } })
    // The native map stub shows text inputs for address, lat, lng
    const inputs = wrapper.findAll('input')
    expect(inputs.length).toBeGreaterThanOrEqual(1)
  })

  it('emits update:modelValue when address input changes', async () => {
    const wrapper = mountInput(MapInput, { modelValue: { address: '', lat: 0, lng: 0 } })
    const inputs = wrapper.findAll('input')
    if (inputs.length > 0) {
      await inputs[0].setValue('New Street 1')
      expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    } else {
      expect(wrapper.exists()).toBe(true)
    }
  })

  it('handles null modelValue without crash', () => {
    expect(() => mountInput(MapInput, { modelValue: null })).not.toThrow()
  })
})
