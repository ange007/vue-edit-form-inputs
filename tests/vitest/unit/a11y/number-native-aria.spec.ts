/**
 * Stage 3 of efi-a11y-aria-on-wrapper-div: Put aria attributes on the native number control.
 * Verifies that NativeNumberInput component places ARIA attributes directly on the
 * input element with proper error message handling.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import NativeNumberInput from '../../../../src/components/inputs/number/adapters/native.vue';

describe('NativeNumberInput — ARIA attributes on native control', () => {
  it('aria-invalid="true" when errorMessage is set', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: null,
        errorMessage: 'This field is required'
      }
    });
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('input').classes()).toContain('is-invalid');
  });

  it('aria-invalid omitted when no errorMessage', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: 5,
        errorMessage: ''
      }
    });
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
    expect(wrapper.find('input').classes()).not.toContain('is-invalid');
  });

  it('aria-required="true" when required prop is true', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: null,
        required: true
      }
    });
    expect(wrapper.find('input').attributes('aria-required')).toBe('true');
  });

  it('aria-required omitted when required is false', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: 1,
        required: false
      }
    });
    expect(wrapper.find('input').attributes('aria-required')).toBeUndefined();
  });

  it('aria-describedby points to error element id', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: null,
        errorMessage: 'Error message'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('my-number_error');
  });

  it('aria-describedby prefers errorId when provided', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: null,
        errorMessage: 'Error message',
        errorId: 'my-number-error'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('my-number-error');
  });

  it('aria-describedby omitted when no errorMessage', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: 7,
        errorMessage: ''
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
  });

  it('aria-describedby omitted when errorMessage is set but no id', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        modelValue: null,
        errorMessage: 'Error message'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
  });

  it('invalid state and aria attributes reflect the error in one render', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'qty',
        modelValue: null,
        required: true,
        errorMessage: 'Qty is required',
        errorId: 'input_qty_0-error'
      }
    });
    const input = wrapper.find('input');
    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe('input_qty_0-error');
    expect(input.classes()).toContain('is-invalid');
  });

  it('input has proper id', () => {
    const wrapper = mount(NativeNumberInput, {
      props: {
        id: 'my-number',
        modelValue: 3
      }
    });
    expect(wrapper.find('input').attributes('id')).toBe('my-number');
  });
});
