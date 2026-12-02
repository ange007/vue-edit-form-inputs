// @vitest-environment jsdom
import { shallowMount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// Regression coverage for validation errors being rendered the moment an empty
// form opens (seen live in a host app Add form: three "This field is required"
// alerts visible before the user touched anything). The mount path validates
// on initialize() (schemaController) and EditFormInputs.vue renders every error
// as a .efi-feedback element. This spec mounts a required schema with an
// empty data object and asserts the DOM holds zero error nodes after nextTick.
//
// Validation always runs on mount (errors/isValid are true to the data: an empty required form is
// invalid), but nothing is SHOWN until a field is touched (blur, validate()/submit(), a server error)
// or validation.showErrors is "always" - see tests/vitest/unit/live-validation.spec.ts.

const globalStubs = {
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

const tick = (w: any) =>
  Promise.resolve()
    .then(() => w.vm.$nextTick())
    .then(() => new Promise(r => setTimeout(r, 10)));

describe('EditFormInputs - no validation errors on mount', () => {
  it('mounts a required schema with an empty data object and renders zero .efi-feedback', async () => {
    const schema = [
      { type: 'text', key: 'username', label: 'Username', validation: [{ name: 'required' }] },
      { type: 'text', key: 'email', label: 'Email', validation: [{ name: 'required' }] }
    ];

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        schema,
        modelValue: {},
        options: { isFlatten: true }
      },
      global: { stubs: globalStubs }
    });

    await tick(wrapper);

    const vm = wrapper.vm as any;
    expect(vm.validateInputs).toBeDefined();

    const errors = wrapper.findAll('.efi-feedback');
    expect(errors.length).toBe(0);

    // Held, not shown: the form is honestly invalid from the first render.
    expect(Object.keys(vm.errors).sort()).toEqual(['email', 'username']);
    expect(vm.isValid).toBe(false);
    expect(vm.visibleErrors).toEqual({});
  });

  it('exposes the validation entry point the wrappers call on submit', async () => {
    const schema = [{ type: 'text', key: 'username', label: 'Username', validation: [{ name: 'required' }] }];

    const wrapper = shallowMount(EditFormInputs as any, {
      props: {
        schema,
        modelValue: {},
        options: { isFlatten: true }
      },
      global: { stubs: globalStubs }
    });

    await tick(wrapper);

    const vm = wrapper.vm as any;
    expect(typeof vm.validateInputs).toBe('function');

    // Nothing is filled in, so a submit-time run still surfaces the required
    // errors - only the mount-time run is suppressed.
    await vm.validateInputs();

    const errorKeys = Object.keys(vm.errors || {}).filter(k => (vm.errors[k] || []).length > 0);
    expect(errorKeys.sort()).toEqual(['username']);
  });
});
