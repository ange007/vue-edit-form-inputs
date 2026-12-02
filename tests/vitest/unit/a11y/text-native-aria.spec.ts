/**
 * Stage 2 of efi-a11y-aria-on-wrapper-div: Put aria attributes on the native text control.
 * Verifies that NativeTextInput component places ARIA attributes directly on the
 * input element with proper error message handling.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import NativeTextInput from '../../../../src/components/inputs/text/adapters/native.vue';
import TextInput from '../../../../src/components/inputs/text/index.vue';

describe('NativeTextInput — ARIA attributes on native control', () => {
  it('aria-invalid="true" when errorMessage is set', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        errorMessage: 'This field is required'
      }
    });
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true');
    expect(wrapper.find('input').classes()).toContain('is-invalid');
  });

  it('aria-invalid omitted when no errorMessage', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        errorMessage: ''
      }
    });
    expect(wrapper.find('input').attributes('aria-invalid')).toBeUndefined();
    expect(wrapper.find('input').classes()).not.toContain('is-invalid');
  });

  it('aria-required="true" when required prop is true', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        required: true
      }
    });
    expect(wrapper.find('input').attributes('aria-required')).toBe('true');
  });

  it('aria-required omitted when required is false', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        required: false
      }
    });
    expect(wrapper.find('input').attributes('aria-required')).toBeUndefined();
  });

  it('aria-describedby points to error element id', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        errorMessage: 'Error message'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('my-input_error');
  });

  it('aria-describedby prefers errorId when provided', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        errorMessage: 'Error message',
        errorId: 'my-input-error'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('my-input-error');
  });

  it('aria-describedby uses errorId even when id is absent', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        modelValue: '',
        errorMessage: 'Error message',
        errorId: 'field-error'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('field-error');
  });

  it('aria-describedby stays omitted when errorMessage is set but no id and no errorId', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        modelValue: '',
        errorMessage: 'Error message'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
  });

  it('aria-describedby falls back to `${id}_error` when errorId is an empty string', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        errorMessage: 'Error message',
        errorId: ''
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('my-input_error');
  });

  it('aria-describedby omitted when no errorMessage', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: '',
        errorMessage: ''
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBeUndefined();
  });

  it('aria attributes land on the input in the multiLang (append) branch too', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'ml-input',
        modelValue: { en: 'hello', uk: 'привіт' },
        errorMessage: 'ml error',
        required: true,
        multiLang: true
      }
    });
    const input = wrapper.find('input');
    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe('ml-input_error');
  });

  it('aria attributes land on the input in the multiLang (prepend) branch', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'ml-prepend',
        modelValue: { en: 'hello', uk: '\u043f\u0440\u0438\u0432\u0456\u0442' },
        errorMessage: 'ml error',
        required: true,
        multiLang: true,
        languageSelectorPosition: 'prepend'
      }
    });
    const input = wrapper.find('input');
    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe('ml-prepend_error');
  });

  it('aria attributes land on the input in the multiLang (top) branch', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'ml-top',
        modelValue: { en: 'hello', uk: '\u043f\u0440\u0438\u0432\u0456\u0442' },
        errorMessage: 'ml error',
        required: true,
        multiLang: true,
        languageSelectorPosition: 'top'
      }
    });
    const input = wrapper.find('input');
    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe('ml-top_error');
  });

  it('aria attributes land on the input in the multiLang (bottom) branch', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'ml-bottom',
        modelValue: { en: 'hello', uk: '\u043f\u0440\u0438\u0432\u0456\u0442' },
        errorMessage: 'ml error',
        required: true,
        multiLang: true,
        languageSelectorPosition: 'bottom'
      }
    });
    const input = wrapper.find('input');
    expect(input.exists()).toBe(true);
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-required')).toBe('true');
    expect(input.attributes('aria-describedby')).toBe('ml-bottom_error');
  });

  it('input has proper id', () => {
    const wrapper = mount(NativeTextInput, {
      props: {
        id: 'my-input',
        modelValue: ''
      }
    });
    expect(wrapper.find('input').attributes('id')).toBe('my-input');
  });
});

describe('TextInput wrapper — errorId forwarding to the native adapter', () => {
  it('forwards a non-empty errorId to the adapter input', () => {
    const wrapper = mount(TextInput, {
      props: {
        id: 'wf-input',
        modelValue: '',
        errorMessage: 'Error message',
        errorId: 'wf-input-error'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('wf-input-error');
  });

  it('with an empty errorId the adapter falls back to `${id}_error`', () => {
    const wrapper = mount(TextInput, {
      props: {
        id: 'wf-input',
        modelValue: '',
        errorMessage: 'Error message'
      }
    });
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('wf-input_error');
  });
});
