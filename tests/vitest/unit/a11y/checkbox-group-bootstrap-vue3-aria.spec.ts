/**
 * Stage 5: aria attributes on the bootstrap-vue3 (bootstrap-vue-next)
 * checkbox-group control.
 *
 * The adapter template only contains `<BFormCheckboxGroup>`; the focusable
 * `<input type="checkbox">` elements are rendered by bootstrap-vue-next
 * itself. Unlike the bootstrap-vue v2 spec (which must stub the group),
 * bootstrap-vue-next is a devDependency of this package, so this spec mounts
 * the REAL component and asserts the adapter puts the ARIA attributes on the
 * rendered inputs, not on the wrapper divs:
 *
 * - `aria-invalid="true"` only while an error message exists (omitted otherwise)
 * - `aria-describedby` resolving to the error element id
 *   (`errorId`, else the `${id}_error` fallback)
 * - `aria-required` present while the field is required, absent otherwise
 */
import { describe, expect, it } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig — same as the adapter's own import: the export genuinely exists and works at
// runtime, only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormCheckboxGroup is a real, valid export at runtime.
import { BFormCheckboxGroup } from 'bootstrap-vue-next';

import BootstrapCheckboxGroup from '../../../../src/components/inputs/checkbox-group/adapters/bootstrap-vue3.vue';

const options = [
  { value: 'a', text: 'Option A' },
  { value: 'b', text: 'Option B' }
];

const baseProps = () => ({
  id: 'input_show_0',
  errorId: 'input_show_0-error',
  modelValue: ['a'],
  options,
  required: true
});

const mountGroup = (extra = {}) =>
  mount(BootstrapCheckboxGroup, {
    props: { ...baseProps(), ...extra },
    global: {
      components: { BFormCheckboxGroup }
    }
  });

describe('bootstrap-vue3 checkbox-group adapter ARIA', () => {
  it('puts the error attributes on every focusable checkbox input', async () => {
    const wrapper = mountGroup({
      errorMessage: 'Select at least one option'
    });
    await flushPromises();

    const inputs = wrapper.findAll('input[type="checkbox"]');
    // One focusable input per option — all of them must carry the attributes.
    expect(inputs).toHaveLength(2);

    inputs.forEach(input => {
      expect(input.attributes('aria-invalid')).toBe('true');
      expect(input.attributes('aria-describedby')).toBe('input_show_0-error');
      expect(input.attributes('aria-required')).toBe('true');
    });

    // The invalid visual state comes from the same message: the adapter
    // passes :state="false" down, and bootstrap-vue-next applies it as
    // `is-invalid` on the option wrappers.
    expect(wrapper.findAll('.is-invalid').length).toBeGreaterThan(0);
  });

  it('uses the ${id}_error fallback when no errorId is passed', async () => {
    const { errorId, ...withoutErrorId } = baseProps();
    void errorId;

    const wrapper = mount(BootstrapCheckboxGroup, {
      props: { ...withoutErrorId, errorId: undefined, errorMessage: 'Required' },
      global: { components: { BFormCheckboxGroup } }
    });
    await flushPromises();

    const inputs = wrapper.findAll('input[type="checkbox"]');
    expect(inputs).toHaveLength(2);
    inputs.forEach(input => {
      expect(input.attributes('aria-describedby')).toBe('input_show_0_error');
      expect(input.attributes('aria-invalid')).toBe('true');
    });
  });

  it('omits aria-invalid and aria-describedby while no error message exists', async () => {
    const wrapper = mountGroup({
      errorMessage: ''
    });
    await flushPromises();

    const inputs = wrapper.findAll('input[type="checkbox"]');
    expect(inputs).toHaveLength(2);
    inputs.forEach(input => {
      expect(input.attributes()).not.toHaveProperty('aria-invalid');
      expect(input.attributes()).not.toHaveProperty('aria-describedby');
    });

    // No error, no invalid styling anywhere in the group.
    expect(wrapper.findAll('.is-invalid')).toHaveLength(0);
  });

  it('leaves aria-required off while the field is not required', async () => {
    const wrapper = mountGroup({
      required: false
    });
    await flushPromises();

    const inputs = wrapper.findAll('input[type="checkbox"]');
    expect(inputs).toHaveLength(2);
    inputs.forEach(input => {
      expect(input.attributes()).not.toHaveProperty('aria-required');
      // aria-invalid is independent of required: still absent without an error.
      expect(input.attributes()).not.toHaveProperty('aria-invalid');
    });
  });

  it('re-synchronises the attributes when the error appears after mount', async () => {
    const wrapper = mountGroup({
      errorMessage: ''
    });
    await flushPromises();

    await wrapper.setProps({
      errorMessage: 'Select at least one option'
    });
    await flushPromises();

    const inputs = wrapper.findAll('input[type="checkbox"]');
    inputs.forEach(input => {
      expect(input.attributes('aria-invalid')).toBe('true');
      expect(input.attributes('aria-describedby')).toBe('input_show_0-error');
    });
  });

  it('removes aria-invalid and aria-describedby when the error disappears after mount', async () => {
    const wrapper = mountGroup({
      errorMessage: 'Select at least one option'
    });
    await flushPromises();

    await wrapper.setProps({
      errorMessage: ''
    });
    await flushPromises();

    const inputs = wrapper.findAll('input[type="checkbox"]');
    inputs.forEach(input => {
      expect(input.attributes()).not.toHaveProperty('aria-invalid');
      expect(input.attributes()).not.toHaveProperty('aria-describedby');
    });
  });

  it('does not break checkbox toggling', async () => {
    const wrapper = mountGroup({
      modelValue: ['a'],
      errorMessage: 'Select at least one option'
    });
    await flushPromises();

    await wrapper.findAll('input[type="checkbox"]')[1].setValue(true);

    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted?.[emitted.length - 1]).toEqual([['a', 'b']]);
  });
});
