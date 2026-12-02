import { describe, it, expect } from 'vitest';
import { mountInput, expectEmit } from '../../helpers/mountInput';
import TextInput from '../../../../src/components/inputs/text/index.vue';

// ─── Password reveal toggle ────────────────────────────────────────────────────

describe('Password reveal toggle', () => {
  it('toggles password visibility when button clicked', async () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '' });
    const button = wrapper.find('button');
    expect(button.exists()).toBe(true);

    // Initially password should be hidden
    const input = wrapper.find('input[type="password"]');
    expect(input.exists()).toBe(true);

    // Click to show password
    await button.trigger('click');
    await wrapper.vm.$nextTick;
    const inputAfterToggle = wrapper.find('input[type="text"]');
    expect(inputAfterToggle.exists()).toBe(true);

    // Click back to hide
    await button.trigger('click');
    await wrapper.vm.$nextTick;
    const inputFinal = wrapper.find('input[type="password"]');
    expect(inputFinal.exists()).toBe(true);
  });

  it('preserves value when toggling visibility', async () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '' });

    // Host-side binding: TextInput is controlled, so the emitted value has to be
    // written back onto the modelValue prop the way a real form does.
    await wrapper.find('input').setValue('testPassword');
    expectEmit(wrapper, 'update:modelValue', 'testPassword');
    await wrapper.setProps({ modelValue: 'testPassword' });

    const button = wrapper.find('button');

    // Toggle to show password
    await button.trigger('click');
    await wrapper.vm.$nextTick;

    // Value survives the toggle and the SAME input element is reused (no remount)
    const input = wrapper.find('input');
    expect(input.attributes('value')).toBe('testPassword');
    expect(input.attributes('type')).toBe('text');

    // Toggle back to hidden
    await button.trigger('click');
    await wrapper.vm.$nextTick;
    const inputHidden = wrapper.find('input');
    expect(inputHidden.attributes('value')).toBe('testPassword');
    expect(inputHidden.attributes('type')).toBe('password');
  });

  it('button only appears for password type', () => {
    const wrapperText = mountInput(TextInput, { type: 'text', modelValue: '' });
    expect(wrapperText.find('button').exists()).toBe(false);

    const wrapperPassword = mountInput(TextInput, { type: 'password', modelValue: '' });
    expect(wrapperPassword.find('button').exists()).toBe(true);
  });
});
