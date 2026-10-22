/**
 * Which UI adapter renders the form.
 *
 * The `uiAdapter` prop had the hard-coded default
 * 'bootstrap-vue' — that is the bootstrap-vue 2 LINE — in every application,
 * on Vue 3 too. The BS2 adapters write `<b-form-…>` tags, and in an
 * application on Vue 3 those tags resolve to bootstrap-vue-next components
 * (the names match) — but with the OLD API: `checked` instead of `model-value`,
 * `@input` instead of `@update:model-value`.
 *
 * So the fields looked right but behaved wrong: a checkbox group never
 * toggled, a select never updated, a switch was rendered as a text field
 * with its value inside.
 *
 * Now the adapter detects the owner: the one that installed the plugin
 * (`vueEditFormInputsUIAdapter`), if the owner did not pick its own.
 */
import { describe, it, expect } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

import EditFormInputs from '../../../../src/components/EditFormInputs.vue'
import { getAdapterName } from '../../../../src/composables/internal/inputRendering'

const schema = [{ key: 'name', type: 'text', label: 'Name' }]

describe('EditFormInputs UI adapter', () => {
  it('follows the adapter installed by the plugin', async () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema },
      global: {
        provide: {
          vueEditFormInputsUIAdapter: { name: 'bootstrap-vue3' },
        },
      },
    })
    await flushPromises()

    expect((wrapper.vm as any).adapterName).toBe('bootstrap-vue3')
    // The field adapters are looked up by the short form of this name.
    expect((wrapper.vm as any).getAdapterName()).toBe('bootstrap3')
  })

  it('the explicit prop wins over the plugin adapter', async () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema, uiAdapter: 'bootstrap-vue2' },
      global: {
        provide: {
          vueEditFormInputsUIAdapter: { name: 'bootstrap-vue3' },
        },
      },
    })
    await flushPromises()

    expect((wrapper.vm as any).adapterName).toBe('bootstrap-vue2')
    expect((wrapper.vm as any).getAdapterName()).toBe('bootstrap')
  })

  it('without a plugin — the Vue 3 line', async () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema },
    })
    await flushPromises()

    expect((wrapper.vm as any).adapterName).toBe('bootstrap-vue3')
  })

  it('the adapter names match the field adapters', () => {
    expect(getAdapterName('bootstrap-vue3')).toBe('bootstrap3')
    expect(getAdapterName('bootstrap-vue-next')).toBe('bootstrap3')
    expect(getAdapterName('bootstrap-vue2')).toBe('bootstrap')
    expect(getAdapterName('bootstrap-vue')).toBe('bootstrap')
    expect(getAdapterName('native')).toBe('native')
  })
})
