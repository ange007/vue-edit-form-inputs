import { describe, it, expect } from 'vitest';
import { mountInput } from '../../helpers/mountInput';
import CheckboxInput from '../../../../src/components/inputs/checkbox/index.vue';

const items = [
  { value: 'a', text: 'A' },
  { value: 'b', text: 'B' },
  { value: 'c', text: 'C' }
];

// Sets .checked on the n-th checkbox and dispatches change on it,
// mirroring a real user toggle.
async function toggleOption(wrapper: any, index: number, checked: boolean) {
  const checkboxes: any[] = wrapper.findAll('input[type="checkbox"]');
  const el = checkboxes[index].element;

  el.checked = checked;
  await checkboxes[index].trigger('change');

  return checkboxes;
}

describe('CheckboxInput — items from null/undefined modelValue', () => {
  it('renders one checkbox per item when modelValue=null', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });

    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(3);
  });

  it('renders one checkbox per item when modelValue=undefined', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: undefined, items });

    expect(wrapper.findAll('input[type="checkbox"]')).toHaveLength(3);
  });

  it('no checkboxes are checked when modelValue=null', () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });
    const checkboxes: any[] = wrapper.findAll('input[type="checkbox"]');

    checkboxes.forEach(cb => expect(cb.element.checked).toBe(false));
  });

  it('emits update:modelValue and change when checking an option from null model', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });

    await toggleOption(wrapper, 0, true);
    const update = wrapper.emitted('update:modelValue');
    const change = wrapper.emitted('change');

    expect(update).toBeTruthy();
    expect(update![0][0]).toEqual(['a']);
    expect(change).toBeTruthy();
    expect(change![0][0]).toEqual(['a']);
    // `input` is declared in emits for compat but the option path must not
    // emit it (EditFormInputs binds only update:modelValue).
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('emits update:modelValue and change when unchecking from array model', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: ['a', 'b'], items });

    await toggleOption(wrapper, 0, false);
    const update = wrapper.emitted('update:modelValue');
    const change = wrapper.emitted('change');

    expect(update).toBeTruthy();
    expect(update![0][0]).toEqual(['b']);
    expect(change).toBeTruthy();
    expect(change![0][0]).toEqual(['b']);
  });

  it('emits [] when unchecking an option from a null model', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });

    await toggleOption(wrapper, 0, false);
    const update = wrapper.emitted('update:modelValue');
    const change = wrapper.emitted('change');

    expect(update).toBeTruthy();
    expect(update![0][0]).toEqual([]);
    expect(change).toBeTruthy();
    expect(change![0][0]).toEqual([]);
  });

  it('checks multiple options updating modelValue prop successively', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: null, items });

    await toggleOption(wrapper, 0, true);
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual(['a']);

    await wrapper.setProps({ modelValue: ['a'] });
    await toggleOption(wrapper, 1, true);
    const update = wrapper.emitted('update:modelValue');
    const change = wrapper.emitted('change');

    expect(update![update!.length - 1][0]).toEqual(['a', 'b']);
    expect(change![change!.length - 1][0]).toEqual(['a', 'b']);
  });

  it('does not duplicate value when checking an already-checked option', async () => {
    const wrapper = mountInput(CheckboxInput, { modelValue: ['a'], items });

    await toggleOption(wrapper, 0, true);
    const update = wrapper.emitted('update:modelValue');

    expect(update).toBeTruthy();
    expect(update![update!.length - 1][0]).toEqual(['a']);
    expect(wrapper.emitted('input')).toBeUndefined();
  });
});
