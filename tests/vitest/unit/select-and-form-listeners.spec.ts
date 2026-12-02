// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import SelectInput from '../../../src/components/inputs/select/index.vue';
import EditFormInputs from '../../../src/components/EditFormInputs.vue';
import { waitFor } from '../helpers/waitFor';

const OPTIONS = [
  { value: 'a', text: 'Apple' },
  { value: 'b', text: 'Banana' },
  { value: 'c', text: 'Cherry' }
];

const schema: any[] = [{ type: 'text', key: 'email', label: 'Email' }];

function mountForm(propsData: Record<string, any> = {}) {
  return mount(EditFormInputs as any, {
    props: {
      schema,
      modelValue: { email: 'a@b.c' },
      ...propsData
    }
  }) as any;
}

async function mountSettled(propsData: Record<string, any> = {}) {
  const wrapper = mountForm(propsData);
  await wrapper.vm.$nextTick();
  await wrapper.vm.$nextTick();
  return wrapper;
}

async function settle() {
  await flushPromises();
}

describe('Select — emits only update:modelValue on selection change', () => {
  it('emits update:modelValue but not input when an option is picked', async () => {
    const wrapper = mount(SelectInput, {
      props: { modelValue: null, items: OPTIONS, searchable: true }
    });

    await waitFor(() => wrapper.find('.ss-control').exists());
    await wrapper.find('.ss-control').trigger('mousedown');
    await wrapper.findAll('li.ss-option')[1].trigger('mousedown');

    const emitted = wrapper.emitted();
    expect(emitted['update:modelValue']).toBeTruthy();
    expect(emitted['update:modelValue']![0][0]).toBe('b');
    expect(emitted['input']).toBeUndefined();
  });

  it('native branch (searchable: false) also emits only update:modelValue, not input', async () => {
    const wrapper = mount(SelectInput, {
      props: { modelValue: null, items: OPTIONS, searchable: false, adapter: 'native' }
    });

    const select = wrapper.find('select');
    expect(select.exists()).toBe(true);

    await select.setValue('b');

    // SelectInput's own emissions: exactly one `update:modelValue`, no `input`.
    const emitted = wrapper.emitted();
    expect(emitted['update:modelValue']).toHaveLength(1);
    expect(emitted['update:modelValue']![0][0]).toBe('b');

    // `handleInput` is the shared entry point for both branches; it must emit
    // exactly one event (the dropped `input` duplicate is gone for native too).
    // `emitted()` returns the live array, so snapshot counts as primitives.
    const beforeModel = wrapper.emitted('update:modelValue')?.length ?? 0;
    const beforeInput = wrapper.emitted('input')?.length ?? 0;
    (wrapper.vm as any).handleInput('c');
    expect(wrapper.emitted('update:modelValue')).toHaveLength(beforeModel + 1);
    expect(wrapper.emitted('input')?.length ?? 0).toBe(beforeInput);
  });
});

describe('EditFormInputs — onInput called once per field change', () => {
  it('calls onInput exactly once when a text field changes', async () => {
    const wrapper = await mountSettled();
    const onInput = vi.spyOn(wrapper.vm, 'onInput');

    const input = wrapper.find('input');
    await input.setValue('new@email.com');

    expect(onInput).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1);
  });
});

describe('EditFormInputs — structure branch keeps a single listener', () => {
  it('forwards one update:modelValue when the structure emits its duplicate events', async () => {
    const columnsSchema: any[] = [
      {
        type: 'columns',
        key: 'columns',
        inputs: [{ type: 'text', key: 'name', label: 'Name' }]
      }
    ];

    const wrapper = await mountSettled({ schema: columnsSchema, modelValue: { name: 'first' } });
    await settle();

    const columns = wrapper.findComponent({ name: 'Columns' });
    expect(columns.exists()).toBe(true);

    columns.vm.emitStructureUpdate({ name: 'first', extra: true });
    await wrapper.vm.$nextTick();

    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toHaveLength(1);
    expect(emitted![0][0]).toMatchObject({ name: 'first', extra: true });
  });
});
