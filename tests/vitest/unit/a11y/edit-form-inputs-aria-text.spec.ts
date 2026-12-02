// @vitest-environment jsdom
/**
 * Stage 4 of efi-a11y-aria-on-wrapper-div: control-level aria spec for the text
 * and number fields, verified end-to-end through EditFormInputs.
 *
 * Stage 1 moved the error text / error element id off the wrapper
 * `<component :is>` and onto `errorMessage` / `errorId` props of the field
 * component; stages 2 and 3 made the native text and number adapters put
 * `aria-invalid` / `aria-required` / `aria-describedby` on the focusable
 * `<input>` itself. This spec pins the whole chain: a required field with an
 * error must expose all three on the rendered control, the `aria-describedby`
 * id must resolve to the error element EditFormInputs renders, and a field
 * without an error (or without the required rule) must stay aria-clean.
 *
 * Only the field *registry* is stubbed, so the routing decision inside
 * EditFormInputs and the real adapter markup are both under test; the error
 * strings come from the real validation engine via vm.validateInputs().
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import NativeTextInput from '../../../../src/components/inputs/text/adapters/native.vue';
import NativeNumberInput from '../../../../src/components/inputs/number/adapters/native.vue';

const vm = (w: any): any => w.vm;

const tick = (w: any) =>
  Promise.resolve()
    .then(() => w.vm.$nextTick())
    .then(() => new Promise(r => setTimeout(r, 10)));

const mountForm = (schema: any[], data: Record<string, any> = {}) =>
  mount(EditFormInputs as any, {
    props: {
      schema,
      modelValue: data,
      options: { isFlatten: true }
    },
    global: {
      stubs: {
        TextInput: NativeTextInput,
        NumberInput: NativeNumberInput
      }
    }
  });

const textSchema = (key: string, validation: any[]) => [{ type: 'text', key, label: key, validation }];

describe('EditFormInputs — control-level aria for text and number', () => {
  it('required text field with an error: all three attributes on the input', async () => {
    const w = mountForm(textSchema('username', [{ name: 'required' }]), {});
    await tick(w);
    await vm(w).validateInputs();
    await tick(w);

    const input = w.find('input');

    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-describedby')).toMatch(/^input_username_0__.+-error$/);

    const describedBy = input.attributes('aria-describedby');
    const errorEl = w.find(`#${describedBy}`);

    expect(errorEl.exists()).toBe(true);
    expect(errorEl.attributes('role')).toBe('alert');
    expect(errorEl.text()).toContain('This field is required');
  });

  it('required number field with an error: all three attributes on the input', async () => {
    const w = mountForm(
      [{ type: 'number', key: 'quantity', label: 'Quantity', validation: [{ name: 'required' }] }],
      {}
    );
    await tick(w);
    await vm(w).validateInputs();
    await tick(w);

    const input = w.find('input');

    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-describedby')).toMatch(/^input_quantity_0__.+-error$/);

    const errorEl = w.find(`#${input.attributes('aria-describedby')}`);

    expect(errorEl.exists()).toBe(true);
    expect(errorEl.text()).toContain('This field is required');
  });

  it('required text field without an error: aria-required stays, aria-invalid / aria-describedby absent', async () => {
    const w = mountForm(textSchema('email', [{ name: 'required' }]), { email: 'user@example.com' });
    await tick(w);
    await vm(w).validateInputs();
    await tick(w);

    const input = w.find('input');

    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-invalid')).toBeUndefined();
    expect(input.attributes('aria-describedby')).toBeUndefined();
  });

  it('optional text field with an error: aria-invalid and aria-describedby on, aria-required absent', async () => {
    const w = mountForm(textSchema('nickname', [{ name: 'minLength', params: [3] }]), { nickname: 'ab' });
    await tick(w);
    await vm(w).validateInputs();
    await tick(w);

    const input = w.find('input');

    expect(input.attributes('aria-required')).toBeUndefined();
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')).toMatch(/^input_nickname_0__.+-error$/);

    const errorEl = w.find(`#${input.attributes('aria-describedby')}`);

    expect(errorEl.exists()).toBe(true);
    expect(errorEl.text()).toBeTruthy();
  });
});
