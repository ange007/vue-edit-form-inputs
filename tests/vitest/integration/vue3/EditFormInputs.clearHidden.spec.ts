// @vitest-environment jsdom
import { shallowMount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

/**
 * `clearHidden` (Vue 3 integration).
 *
 * Covers the two behaviours fixed by efi-validation-hidden-fields-counted at the
 * component boundary:
 *   1. A required field hidden by its `visible` condition produces no error and
 *      does not block `isValid`.
 *   2. `clearHidden: true` drops a currently-hidden field from the emitted data
 *      payload (`update:modelValue` / `update:data` / `input`), while the internal
 *      form store keeps the value. The default (`clearHidden: false`) is
 *      unchanged: hidden values still ride along in the payload.
 *
 * Mounted the same way as EditFormInputs.test.ts: shallowMount with the input
 * components stubbed, so only the EFI shell (props + composable) is exercised.
 */

function waitAll(wrapper: any) {
  return Promise.resolve()
    .then(() => wrapper.vm.$nextTick())
    .then(() => new Promise(resolve => setTimeout(resolve, 10)));
}

const stubs = {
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
  SpinNumberInput: true,
  Section: true,
  Columns: true,
  Tabs: true,
  List: true,
  SwitchSection: true,
  MultiLangSection: true
};

// Return type is `any`: shallowMount infers a narrow vm type from the concrete
// props literal, but we exercise the composable surface exposed through setup
// (validateInputs / isValid / errors / updateData / inputs / onInput), which
// that inferred type does not list. Same treatment as waitAll's `wrapper: any`.
function mountEfi(props: Record<string, any>): any {
  return shallowMount(EditFormInputs as any, {
    props: {
      options: { isFlatten: true },
      ...props
    },
    global: { stubs }
  });
}

// `role` toggles the visibility of `adminNote`: visible only when role === 'admin'.
const schema = [
  { type: 'text', key: 'name', label: 'Name', validation: ['required'] },
  { type: 'text', key: 'role', label: 'Role' },
  { type: 'text', key: 'adminNote', label: 'Admin note', visible: { role: 'admin' }, validation: ['required'] }
];

describe('EditFormInputs - clearHidden (Vue 3 integration)', () => {
  it('a hidden required field produces no error and does not block isValid', async () => {
    // role: 'user' -> adminNote hidden; name filled -> the form must be valid.
    const wrapper = mountEfi({
      schema,
      modelValue: { name: 'Alice', role: 'user', adminNote: '' },
      clearHidden: true
    });

    await waitAll(wrapper);
    const result = await wrapper.vm.validateInputs();

    expect(result.valid).toBe(true);
    expect(wrapper.vm.isValid).toBe(true);
    expect(result.errors.adminNote).toBeUndefined();
    expect(wrapper.vm.errors.adminNote).toBeUndefined();
  });

  it('fills a visible required field unblocks the form while the hidden one stays out', async () => {
    // name empty (visible, required) -> invalid; adminNote hidden -> not the cause.
    const wrapper = mountEfi({
      schema,
      modelValue: { name: '', role: 'user', adminNote: 'stale' },
      clearHidden: true
    });

    await waitAll(wrapper);
    const before = await wrapper.vm.validateInputs();

    expect(before.valid).toBe(false);
    expect(wrapper.vm.isValid).toBe(false);
    expect(before.errors.name).toBeDefined();
    expect(before.errors.adminNote).toBeUndefined();

    // Fill the visible field; the still-hidden required field must not block.
    wrapper.vm.updateData({ name: 'Bob' });
    await waitAll(wrapper);
    const after = await wrapper.vm.validateInputs();

    expect(after.valid).toBe(true);
    expect(wrapper.vm.isValid).toBe(true);
    expect(after.errors.adminNote).toBeUndefined();
  });

  it('clearHidden: true drops hidden fields from the emitted payload but keeps them in the store', async () => {
    // role: 'admin' -> adminNote visible and prefilled.
    const wrapper = mountEfi({
      schema,
      modelValue: { name: 'Alice', role: 'admin', adminNote: 'old' },
      clearHidden: true
    });

    await waitAll(wrapper);

    // Flip role to 'user': adminNote becomes hidden (and required, so it must not error).
    const roleInput = wrapper.vm.inputs.find(i => i.getKey() === 'role');
    expect(roleInput).toBeTruthy();

    wrapper.vm.onInput('user', roleInput, 1);
    await waitAll(wrapper);
    await new Promise(resolve => setTimeout(resolve, 50));

    const emitted = wrapper.emitted();
    expect(emitted['update:modelValue']).toBeTruthy();

    const last = emitted['update:modelValue'][emitted['update:modelValue'].length - 1][0];
    expect(last.name).toBe('Alice');
    expect(last.role).toBe('user');
    expect(last.adminNote).toBeUndefined(); // hidden -> omitted from the payload

    // The legacy aliases must carry the same payload.
    for (const event of ['update:data', 'input']) {
      const aliasEvents = emitted[event];
      expect(aliasEvents).toBeTruthy();
      const aliasLast = aliasEvents[aliasEvents.length - 1][0];
      expect(aliasLast.adminNote).toBeUndefined();
      expect(aliasLast.role).toBe('user');
    }

    // The store itself still carries the hidden value.
    expect(wrapper.vm.currentData.adminNote).toBe('old');
  });

  it('clearHidden: true drops multiple hidden fields at once', async () => {
    const multi = [
      { type: 'text', key: 'name', label: 'Name' },
      { type: 'text', key: 'a', label: 'A', visible: { name: 'x' } },
      { type: 'text', key: 'b', label: 'B', visible: { name: 'y' } }
    ];

    const wrapper = mountEfi({
      schema: multi,
      modelValue: { name: 'z', a: 'va', b: 'vb' },
      clearHidden: true
    });

    await waitAll(wrapper);

    // Trigger an emission (name is the only always-visible field).
    const nameInput = wrapper.vm.inputs.find(i => i.getKey() === 'name');
    expect(nameInput).toBeTruthy();
    wrapper.vm.onInput('edited', nameInput, 0);
    await waitAll(wrapper);
    await new Promise(resolve => setTimeout(resolve, 50));

    const emitted = wrapper.emitted();
    const last = emitted['update:modelValue'][emitted['update:modelValue'].length - 1][0];

    expect(last.name).toBe('edited');
    expect(last.a).toBeUndefined();
    expect(last.b).toBeUndefined();
  });

  it('revalidation clears the error of a field that just became hidden', async () => {
    const wrapper = mountEfi({
      schema,
      modelValue: { name: 'Alice', role: 'admin', adminNote: '' },
      clearHidden: true
    });

    await waitAll(wrapper);

    // adminNote visible (role: 'admin') and empty -> required error.
    const first = await wrapper.vm.validateInputs();
    expect(first.errors.adminNote).toBeDefined();

    // Hide it; revalidation must drop the stale error.
    wrapper.vm.updateData({ role: 'user' });
    await waitAll(wrapper);
    const second = await wrapper.vm.validateInputs();

    expect(second.errors.adminNote).toBeUndefined();
    expect(wrapper.vm.errors.adminNote).toBeUndefined();
    expect(second.valid).toBe(true);
    expect(wrapper.vm.isValid).toBe(true);
  });

  it('default (clearHidden: false) keeps hidden values in the emitted payload', async () => {
    const wrapper = mountEfi({
      schema,
      modelValue: { name: 'Alice', role: 'admin', adminNote: 'old' }
    });

    await waitAll(wrapper);

    const roleInput = wrapper.vm.inputs.find(i => i.getKey() === 'role');
    expect(roleInput).toBeTruthy();
    wrapper.vm.onInput('user', roleInput, 1);
    await waitAll(wrapper);
    await new Promise(resolve => setTimeout(resolve, 50));

    const emitted = wrapper.emitted();
    expect(emitted['update:modelValue']).toBeTruthy();
    const last = emitted['update:modelValue'][emitted['update:modelValue'].length - 1][0];

    // Hidden value still rides along — the pre-existing behaviour.
    expect(last.adminNote).toBe('old');
    expect(last.role).toBe('user');
  });
});
