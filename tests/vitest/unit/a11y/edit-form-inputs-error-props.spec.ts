// @vitest-environment jsdom
/**
 * Stage 1 of efi-a11y-aria-on-wrapper-div: EditFormInputs must route the field's
 * error text and its error element id DOWN to the input component instead of
 * binding `aria-invalid` / `aria-describedby` on the wrapper `<component :is>`.
 *
 * The wrapper previously set the two aria attributes on the input component
 * itself, which landed on the *root element of the adapter* (a <div> for
 * bootstrap-vue controls), not on the focusable control — so screen readers
 * never saw them. Passing `errorMessage` / `errorId` instead lets each adapter
 * put `aria-invalid` / `aria-describedby` on its real control.
 */
import { describe, it, expect } from 'vitest';
import { shallowMount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// The stub only RECORDS the props EditFormInputs hands to the field component.
// Validation itself runs through the real ValidationEngine (vm.validateInputs()),
// so the error string under test is produced by production code, not a mock.
const receivedProps: Record<string, any>[] = [];

const textInputStub = {
  name: 'TextInput',
  props: ['id', 'modelValue', 'errorMessage', 'errorId', 'required', 'type'],
  template: '<input class="stub-input" :value="modelValue" />'
};

const mountForm = (schema: any[], data: Record<string, any> = {}) =>
  shallowMount(EditFormInputs as any, {
    // `as any` follows the existing specs (tests/vitest/integration/vue3/Validation.integration.test.ts):
    // the loose typing keeps vm.validateInputs available; the real component is what renders.
    props: {
      schema,
      modelValue: data,
      options: { isFlatten: true }
    },
    global: {
      stubs: {
        TextInput: {
          ...textInputStub,
          render(this: any) {
            receivedProps.push({
              id: this.id,
              modelValue: this.modelValue,
              errorMessage: this.errorMessage,
              errorId: this.errorId,
              required: this.required,
              type: this.type
            });

            return null;
          }
        }
      }
    }
  });

// `wrapper.vm` is untyped in these specs (the same tsc gap the existing
// tests/vitest/integration/vue3/Validation.integration.test.ts hits), so read the
// methods through a local cast rather than annotating every call site.
const vm = (w: any): any => w.vm;

const tick = (w: any) =>
  Promise.resolve()
    .then(() => w.vm.$nextTick())
    .then(() => new Promise(r => setTimeout(r, 10)));

describe('EditFormInputs — error props routed to inputs', () => {
  it('passes errorMessage and errorId to the input component', async () => {
    receivedProps.length = 0;
    const wrapper = mountForm(
      [{ type: 'text', key: 'username', label: 'Username', validation: [{ name: 'required' }] }],
      {}
    );
    await tick(wrapper);

    // Before validation: no error text, but errorId is always present and follows
    // the getInputKey(input, index, true) + '-error' convention.
    expect(receivedProps.length).toBeGreaterThan(0);
    expect(receivedProps[0].errorId).toMatch(/^input_username_0__.+-error$/);
    expect(receivedProps[0].errorMessage).toBe('');

    await vm(wrapper).validateInputs();
    await tick(wrapper);

    const errorMessage = receivedProps[receivedProps.length - 1].errorMessage;

    expect(errorMessage).toBeTruthy();
    expect(errorMessage).toBe('This field is required');
    expect(receivedProps[receivedProps.length - 1].errorId).toMatch(/^input_username_0__.+-error$/);
  });

  it('renders the error element with the id it passes down', async () => {
    receivedProps.length = 0;
    const wrapper = mountForm([{ type: 'text', key: 'email', label: 'Email', validation: [{ name: 'required' }] }], {});
    await tick(wrapper);

    await vm(wrapper).validateInputs();
    await tick(wrapper);

    const errorEl = wrapper.find('[id^="input_email_0__"][id$="-error"]');

    expect(errorEl.exists()).toBe(true);
    expect(errorEl.attributes('role')).toBe('alert');
    expect(errorEl.text()).toBe(receivedProps[receivedProps.length - 1].errorMessage);
    expect(errorEl.text()).toBe('This field is required');
  });

  it('keeps the input aria-clean: no aria-invalid / aria-describedby on the input component', async () => {
    receivedProps.length = 0;
    const wrapper = mountForm([{ type: 'text', key: 'name', label: 'Name', validation: [{ name: 'required' }] }], {});
    await tick(wrapper);

    await vm(wrapper).validateInputs();
    await tick(wrapper);

    const last = receivedProps[receivedProps.length - 1];

    expect(last['aria-invalid']).toBeUndefined();
    expect(last['aria-describedby']).toBeUndefined();
    expect(last.errorMessage).toBeTruthy();
    expect(last.errorId).toMatch(/^input_name_0__.+-error$/);
  });
});
