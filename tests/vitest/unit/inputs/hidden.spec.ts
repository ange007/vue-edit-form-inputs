import { describe, it, expect } from 'vitest';
import HiddenInput from '../../../../src/components/inputs/hidden/index.vue';
import { mountInput } from '../../helpers/mountInput';

function mountHidden(props: Record<string, any> = {}) {
  return mountInput(HiddenInput, props);
}

describe('HiddenInput', () => {
  it('renders an input of type hidden', () => {
    const wrapper = mountHidden({ modelValue: 'secret' });
    const input = wrapper.find('input[type="hidden"]');
    expect(input.exists()).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe('secret');
  });

  it('carries the model value on the hidden input', () => {
    const wrapper = mountHidden({ modelValue: 'token-123' });
    expect(wrapper.find('input[type="hidden"]').attributes('value')).toBe('token-123');
  });

  it('emits update:modelValue on input', async () => {
    const wrapper = mountHidden({ modelValue: '' });
    const input = wrapper.find('input[type="hidden"]');
    await input.setValue('new-secret');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe('new-secret');
  });

  it('emits change on change event', async () => {
    const wrapper = mountHidden({ modelValue: '' });
    const input = wrapper.find('input[type="hidden"]');
    await input.trigger('change');
    expect(wrapper.emitted('change')).toBeTruthy();
  });
});
