// @vitest-environment jsdom
import { shallowMount } from '@vue/test-utils';
import { describe, it, expect, beforeEach } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

function waitAll(wrapper: any) {
  return Promise.resolve()
    .then(() => wrapper.vm.$nextTick())
    .then(() => new Promise(resolve => setTimeout(resolve, 10)));
}

describe('EditFormInputs — componentOptions source (stage 2)', () => {
  beforeEach(() => {
    // silence console for clean test output; setup.vue3.ts already mocks console
  });

  function mountWith(props: any) {
    const schema = [
      { type: 'section', key: 'items', label: 'Items', inputs: [{ key: 'text', type: 'text', label: 'Text' }] }
    ];
    return shallowMount(EditFormInputs as any, {
      props: { schema, ...props },
      global: {
        stubs: {
          Section: true,
          List: true,
          MultiLangSection: true,
          SwitchSection: true,
          Columns: true,
          Tabs: true,
          CompactList: true,
          TextInput: true,
          TextareaInput: true,
          CheckboxInput: true,
          SelectInput: true,
          NumberInput: true,
          RangeInput: true,
          DateInput: true,
          TimeInput: true,
          FileInput: true,
          TagsInput: true,
          RichTextInput: true,
          ColorInput: true,
          SwitchInput: true,
          ButtonInput: true,
          MapInput: true,
          ImageInput: true,
          CodeInput: true,
          EditorInput: true,
          CheckboxGroupInput: true,
          SpinNumberInput: true
        }
      }
    });
  }

  it('exposes componentOptions from the core composable as a single source', async () => {
    const wrapper = mountWith({ options: { debounceWait: 42, isFlatten: true } });
    await waitAll(wrapper);

    const vm: any = wrapper.vm;
    expect(vm.componentOptions).toBeDefined();
    expect(typeof vm.componentOptions).toBe('object');
    expect(vm.componentOptions.debounceWait).toBe(42);
  });

  it('componentOptions carries options.debounceWait and options through to child structures', async () => {
    const wrapper = mountWith({ options: { debounceWait: 100, locale: 'uk', isFlatten: true } });
    await waitAll(wrapper);

    const section = wrapper.findComponent({ name: 'Section' });
    expect(section.exists()).toBe(true);

    // The structure component receives :options="componentOptions" from EditFormInputs.
    // Assert the bound prop rather than the stub's own `vm.options` — VTU's
    // shallow stub internals are not part of the public contract.
    const sectionOptions = section.props('options');
    expect(sectionOptions).toBeDefined();
    expect(sectionOptions.debounceWait).toBe(100);
    expect(sectionOptions.locale).toBe('uk');
    expect(sectionOptions.isFlatten).toBe(true);
  });

  it('componentOptions keeps a usable default when options/debounceWait are absent', async () => {
    const wrapper = mountWith({ schema: [{ type: 'text', key: 'a', label: 'A' }] });
    await waitAll(wrapper);

    const vm: any = wrapper.vm;
    expect(vm.componentOptions).toBeDefined();
    expect(typeof vm.componentOptions).toBe('object');
    expect(typeof vm.componentOptions.debounceWait).toBe('number');
  });
});
