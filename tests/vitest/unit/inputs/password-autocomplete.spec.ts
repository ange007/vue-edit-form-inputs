import { describe, it, expect } from 'vitest';
import { mountInput } from '../../helpers/mountInput';
import TextInput from '../../../../src/components/inputs/text/index.vue';

// ─── Password input autocomplete="new-password" ───────────────────────────

describe('Password input autocomplete', () => {
  it('renders autocomplete="new-password" for type="password" when no autocomplete prop is given', () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '' });
    const input = wrapper.find('input[type="password"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('autocomplete')).toBe('new-password');
  });

  it('falls back to autocomplete="new-password" for type="password" with an explicit empty string', () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '', autocomplete: '' });
    const input = wrapper.find('input[type="password"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('autocomplete')).toBe('new-password');
  });

  it('does NOT override an explicit autocomplete prop for type="password"', () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '', autocomplete: 'current-password' });
    const input = wrapper.find('input[type="password"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('autocomplete')).toBe('current-password');
  });

  it('respects an explicit autocomplete="off" for type="password"', () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '', autocomplete: 'off' });
    const input = wrapper.find('input[type="password"]');
    expect(input.attributes('autocomplete')).toBe('off');
  });

  it('passes through the provided autocomplete for type="email" (no new-password default)', () => {
    const wrapper = mountInput(TextInput, { type: 'email', modelValue: '', autocomplete: 'email' });
    const input = wrapper.find('input[type="email"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('autocomplete')).toBe('email');
  });

  it('renders no autocomplete attribute for type="text" when not provided', () => {
    const wrapper = mountInput(TextInput, { type: 'text', modelValue: '' });
    const input = wrapper.find('input[type="text"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('autocomplete')).toBeUndefined();
  });

  it('renders no autocomplete attribute for type="email" when not provided', () => {
    const wrapper = mountInput(TextInput, { type: 'email', modelValue: '' });
    const input = wrapper.find('input[type="email"]');
    expect(input.attributes('autocomplete')).toBeUndefined();
  });

  it('renders no autocomplete attribute for type="tel" when not provided', () => {
    const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
    const input = wrapper.find('input[type="tel"]');
    expect(input.attributes('autocomplete')).toBeUndefined();
  });

  it('still emits update:modelValue on user input for type="password"', async () => {
    const wrapper = mountInput(TextInput, { type: 'password', modelValue: '' });
    const input = wrapper.find('input[type="password"]');
    await input.setValue('S3cret!');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    expect(wrapper.emitted('update:modelValue')![0][0]).toEqual('S3cret!');
  });
});
