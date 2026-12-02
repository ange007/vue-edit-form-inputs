/**
 * Which UI adapter renders the form.
 *
 * The `uiAdapter` prop had a hard-coded default ('bootstrap-vue', an alias of
 * bootstrap-vue-next), so an application on Vuetify or Tailwind still got
 * Bootstrap tags: the fields looked right but behaved wrong.
 *
 * Now the adapter detects the owner: the one that installed the plugin
 * (`vueEditFormInputsUIAdapter`), if the owner did not pick its own.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';

import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { getAdapterName } from '../../../../src/utils/form/inputRendering';

const schema = [{ key: 'name', type: 'text', label: 'Name' }];

describe('EditFormInputs UI adapter', () => {
  it('follows the adapter installed by the plugin', async () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema },
      global: {
        provide: {
          vueEditFormInputsUIAdapter: { name: 'bootstrap-vue3' }
        }
      }
    });
    await flushPromises();

    expect((wrapper.vm as any).adapterName).toBe('bootstrap-vue3');
    // The field adapters are looked up by the short form of this name.
    expect((wrapper.vm as any).getAdapterName()).toBe('bootstrap3');
  });

  it('the explicit prop wins over the plugin adapter', async () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema, uiAdapter: 'vuetify3' },
      global: {
        provide: {
          vueEditFormInputsUIAdapter: { name: 'bootstrap-vue3' }
        }
      }
    });
    await flushPromises();

    expect((wrapper.vm as any).adapterName).toBe('vuetify3');
    expect((wrapper.vm as any).getAdapterName()).toBe('vuetify3');
  });

  it('without a plugin and without a prop - native HTML, not a UI framework', async () => {
    const wrapper = mount(EditFormInputs, {
      props: { modelValue: {}, schema }
    });
    await flushPromises();

    expect((wrapper.vm as any).adapterName).toBe('native');
    expect((wrapper.vm as any).getAdapterName()).toBe('native');
  });

  it('the adapter names match the field adapters', () => {
    expect(getAdapterName('bootstrap-vue3')).toBe('bootstrap3');
    expect(getAdapterName('bootstrap-vue-next')).toBe('bootstrap3');
    expect(getAdapterName('bootstrap-vue')).toBe('bootstrap3');
    expect(getAdapterName('vuetify')).toBe('vuetify3');
    expect(getAdapterName('native')).toBe('native');
  });
});
