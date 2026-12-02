// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';

import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// Stubs forward every attribute EditFormInputs binds through
// v-bind="getInputPropsWithDynamic(input)" onto the underlying element, so the
// derived control attributes (name, required, aria-required, inputmode,
// autocomplete) can be asserted on real DOM instead of component props.
const inputStub = { template: '<input v-bind="$attrs" />' };
const SelectInputStub = {
  template: '<select v-bind="$attrs"><option value="">—</option><option value="a">A</option></select>'
};

const stubs = {
  TextInput: inputStub,
  EmailInput: inputStub,
  PasswordInput: inputStub,
  NumberInput: inputStub,
  TelInput: inputStub,
  UrlInput: inputStub,
  SearchInput: inputStub,
  SelectInput: SelectInputStub
};

const mountForm = (schema: Record<string, unknown> | Record<string, unknown>[]) =>
  mount(EditFormInputs as any, {
    props: { schema: Array.isArray(schema) ? schema : [schema], options: { isFlatten: true } },
    global: { stubs }
  });

// Field id is `input_<key>_0` for a single flat field.
const inputByKey = (wrapper: any, key: string) => wrapper.find(`input[id^="input_${key}_0"]`);
const selectByKey = (wrapper: any, key: string) => wrapper.find(`select[id^="input_${key}_0"]`);
const controlOf = (wrapper: any, schema: any) =>
  schema.type === 'select' ? selectByKey(wrapper, schema.key) : inputByKey(wrapper, schema.key);

describe('EditFormInputs control attributes (a11y)', () => {
  it.each([
    ['text', { type: 'text', key: 'username' }],
    ['email', { type: 'email', key: 'email' }],
    ['password', { type: 'password', key: 'password' }],
    ['number', { type: 'number', key: 'count' }],
    ['tel', { type: 'tel', key: 'phone' }],
    ['url', { type: 'url', key: 'website' }],
    ['search', { type: 'search', key: 'q' }],
    ['select', { type: 'select', key: 'role' }]
  ])('sets name to the field key for %s', async (_label, schema) => {
    const wrapper = mountForm(schema);
    await wrapper.vm.$nextTick();
    const control = controlOf(wrapper, schema);
    expect(control.exists()).toBe(true);
    expect(control.attributes('name')).toBe(schema.key);
    wrapper.unmount();
  });

  it.each([
    { type: 'text', key: 'username', rules: ['required'] },
    { type: 'password', key: 'password', rules: ['required'] },
    { type: 'email', key: 'email', rules: ['required'] },
    { type: 'number', key: 'count', rules: ['required'] },
    { type: 'select', key: 'role', rules: ['required'] }
  ])('marks required $type with required, aria-required and hidden label text', async schema => {
    const wrapper = mountForm(schema);
    await wrapper.vm.$nextTick();
    const control = controlOf(wrapper, schema);
    const label = wrapper.find('label.efi-label');

    expect(control.attributes('required')).toBeDefined();
    expect(control.attributes('aria-required')).toBe('true');
    expect(label.exists()).toBe(true);
    // Required marker is accessible text inside the label (not a decorative star).
    const hiddenText = label.find('.efi-visually-hidden');
    expect(hiddenText.exists()).toBe(true);
    expect(hiddenText.text().trim()).toBe('Required field');
    const star = label.find('.efi-required');
    expect(star.exists()).toBe(true);
    expect(star.attributes('aria-hidden')).toBe('true');
    wrapper.unmount();
  });

  it.each([
    { type: 'text', key: 'username', expectedInputmode: undefined, expectedAutocomplete: undefined },
    { type: 'email', key: 'email', expectedInputmode: 'email', expectedAutocomplete: 'email' },
    { type: 'password', key: 'password', expectedInputmode: undefined, expectedAutocomplete: 'current-password' },
    { type: 'number', key: 'count', expectedInputmode: 'numeric', expectedAutocomplete: undefined },
    { type: 'tel', key: 'phone', expectedInputmode: 'tel', expectedAutocomplete: 'tel' },
    { type: 'url', key: 'website', expectedInputmode: 'url', expectedAutocomplete: 'url' },
    { type: 'search', key: 'q', expectedInputmode: 'search', expectedAutocomplete: undefined }
  ])('derives default inputmode and autocomplete for %s', async schema => {
    const wrapper = mountForm(schema);
    await wrapper.vm.$nextTick();
    const control = controlOf(wrapper, schema);

    if (schema.expectedInputmode === undefined) {
      expect(control.attributes('inputmode')).toBeUndefined();
    } else {
      expect(control.attributes('inputmode')).toBe(schema.expectedInputmode);
    }

    if (schema.expectedAutocomplete === undefined) {
      expect(control.attributes('autocomplete')).toBeUndefined();
    } else {
      expect(control.attributes('autocomplete')).toBe(schema.expectedAutocomplete);
    }
    wrapper.unmount();
  });

  it('omits required and aria-required for optional fields', async () => {
    const wrapper = mountForm({ type: 'text', key: 'nickname' });
    await wrapper.vm.$nextTick();
    const control = inputByKey(wrapper, 'nickname');
    expect(control.attributes('required')).toBeUndefined();
    expect(control.attributes('aria-required')).toBeUndefined();
    wrapper.unmount();
  });

  it('uses new-password autocomplete for confirmation fields', async () => {
    const wrapper = mountForm({ type: 'password', key: 'confirm_password' });
    await wrapper.vm.$nextTick();
    expect(inputByKey(wrapper, 'confirm_password').attributes('autocomplete')).toBe('new-password');
    wrapper.unmount();
  });

  it('uses decimal inputmode for number fields with fractional steps', async () => {
    const wrapper = mountForm({ type: 'number', key: 'rate', step: '0.01' });
    await wrapper.vm.$nextTick();
    expect(inputByKey(wrapper, 'rate').attributes('inputmode')).toBe('decimal');
    wrapper.unmount();
  });

  it.each([
    { schema: { type: 'text', key: 'username', props: { name: 'custom_name' } }, expected: 'custom_name' },
    { schema: { type: 'text', key: 'username', props: { inputmode: 'url' } }, expectedInputmode: 'url' },
    { schema: { type: 'password', key: 'pw', props: { autocomplete: 'on' } }, expectedAutocomplete: 'on' }
  ])('applies schema.props override: %j', async ({ schema, expected, expectedInputmode, expectedAutocomplete }) => {
    const wrapper = mountForm(schema);
    await wrapper.vm.$nextTick();
    const control = inputByKey(wrapper, schema.key);

    if (expected !== undefined) {
      expect(control.attributes('name')).toBe(expected);
    }
    if (expectedInputmode !== undefined) {
      expect(control.attributes('inputmode')).toBe(expectedInputmode);
    }
    if (expectedAutocomplete !== undefined) {
      expect(control.attributes('autocomplete')).toBe(expectedAutocomplete);
    }
    wrapper.unmount();
  });
});
