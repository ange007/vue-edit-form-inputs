import { describe, it, expect } from 'vitest';
import { mountInput, expectEmit } from '../../helpers/mountInput';
import TextInput from '../../../../src/components/inputs/text/index.vue';
import { isPhone, isStrongPassword, validationRules } from '../../../../src/utils/helpers';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';

// ─── Hidden, Tel, and Password inputs combined spec ────────────────────────────

describe('Hidden, Tel, and Password inputs', () => {
  // Hidden input rendering
  describe('Hidden input', () => {
    it('renders type="hidden" when type="hidden"', () => {
      const wrapper = mountInput(TextInput, { type: 'hidden', modelValue: '' });
      const input = wrapper.find('input[type="hidden"]');
      expect(input.exists()).toBe(true);
    });

    it('does NOT show password reveal toggle for hidden fields', () => {
      const wrapper = mountInput(TextInput, { type: 'hidden', modelValue: '' });
      const button = wrapper.find('button');
      expect(button.exists()).toBe(false);
    });

    it('does NOT have autocomplete attribute when not provided', () => {
      const wrapper = mountInput(TextInput, { type: 'hidden', modelValue: '' });
      const input = wrapper.find('input[type="hidden"]');
      expect(input.attributes('autocomplete')).toBeUndefined();
    });
  });

  // Tel input rendering and behavior
  describe('Tel input', () => {
    it('renders inputmode="tel" for type="tel"', () => {
      const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
      const input = wrapper.find('input[type="tel"]');
      expect(input.exists()).toBe(true);
      expect(input.attributes('inputmode')).toBe('tel');
    });

    it('does NOT have autocomplete attribute when not provided', () => {
      const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
      const input = wrapper.find('input[type="tel"]');
      expect(input.attributes('autocomplete')).toBeUndefined();
    });

    it('does NOT show password reveal toggle for tel fields', () => {
      const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
      const button = wrapper.find('button');
      expect(button.exists()).toBe(false);
    });

    it('applies mask formatting when mask is provided', async () => {
      const wrapper = mountInput(TextInput, {
        type: 'tel',
        modelValue: '',
        mask: '(999) 999-9999'
      });
      const input = wrapper.find('input[type="tel"]');
      await input.setValue('5551234');
      expectEmit(wrapper, 'update:modelValue', '(555) 123-4');
    });

    it('keeps inputmode="tel" with mask formatting', async () => {
      const wrapper = mountInput(TextInput, {
        type: 'tel',
        modelValue: '',
        mask: '(999) 999-9999'
      });
      const input = wrapper.find('input[type="tel"]');
      expect(input.attributes('inputmode')).toBe('tel');
      await input.setValue('5551234');
      expect(input.attributes('inputmode')).toBe('tel');
    });

    it('does NOT show password reveal toggle for tel fields', () => {
      const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
      const button = wrapper.find('button');
      expect(button.exists()).toBe(false);
    });

    it('does NOT have autocomplete attribute when not provided', () => {
      const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
      const input = wrapper.find('input[type="tel"]');
      expect(input.attributes('autocomplete')).toBeUndefined();
    });

    it('does NOT show password reveal toggle for tel fields', () => {
      const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
      const button = wrapper.find('button');
      expect(button.exists()).toBe(false);
    });

    it('applies mask formatting when mask is provided', async () => {
      const wrapper = mountInput(TextInput, {
        type: 'tel',
        modelValue: '',
        mask: '(999) 999-9999'
      });
      const input = wrapper.find('input[type="tel"]');
      await input.setValue('5551234');
      expectEmit(wrapper, 'update:modelValue', '(555) 123-4');
    });

    it('keeps inputmode="tel" with mask formatting', async () => {
      const wrapper = mountInput(TextInput, {
        type: 'tel',
        modelValue: '',
        mask: '(999) 999-9999'
      });
      const input = wrapper.find('input[type="tel"]');
      expect(input.attributes('inputmode')).toBe('tel');
      await input.setValue('5551234');
      expect(input.attributes('inputmode')).toBe('tel');
    });
  });

  // Password input with reveal toggle and autocomplete
  describe('Password input with reveal toggle and autocomplete', () => {
    it('shows password reveal toggle for type="password"', () => {
      const wrapper = mountInput(TextInput, { type: 'password', modelValue: '' });
      const button = wrapper.find('button');
      expect(button.exists()).toBe(true);
    });
    it('toggles password visibility when button clicked', async () => {
      const wrapper = mountInput(TextInput, { type: 'password', modelValue: '' });
      const button = wrapper.find('button');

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
  });

  // Strong password validation
  describe('Strong password validation', () => {
    it('validates strong passwords end-to-end', async () => {
      const engine = new ValidationEngine();
      engine.registerRule('strongPassword', validationRules.strongPassword as any, 'Password is not strong enough');

      const result = await engine.validateValue('GoodPassword123$', [{ name: 'strongPassword', params: [] }]);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('rejects weak passwords end-to-end', async () => {
      const engine = new ValidationEngine();
      engine.registerRule('strongPassword', validationRules.strongPassword as any, 'Password is not strong enough');

      const result = await engine.validateValue('weak', [{ name: 'strongPassword', params: [] }]);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password is not strong enough');
    });

    it('parses a Laravel-style rule string ("strongPassword") the same way', async () => {
      const engine = new ValidationEngine();
      engine.registerRule('strongPassword', validationRules.strongPassword as any, 'Password is not strong enough');

      const valid = await engine.validateValue('GoodPassword123$', 'strongPassword');
      expect(valid.valid).toBe(true);

      const invalid = await engine.validateValue('bad', 'strongPassword');
      expect(invalid.valid).toBe(false);
    });
  });

  // Integration scenarios
  describe('Integration scenarios', () => {
    it('hidden and tel inputs do NOT get password reveal toggle', () => {
      const wrapperHidden = mountInput(TextInput, { type: 'hidden', modelValue: '' });
      expect(wrapperHidden.find('button').exists()).toBe(false);

      const wrapperTel = mountInput(TextInput, { type: 'tel', modelValue: '' });
      expect(wrapperTel.find('button').exists()).toBe(false);

      const wrapperPassword = mountInput(TextInput, { type: 'password', modelValue: '' });
      expect(wrapperPassword.find('button').exists()).toBe(true);
    });

    it('autocomplete attribute only present on explicit password type', () => {
      const wrapperText = mountInput(TextInput, { type: 'text', modelValue: '' });
      expect(wrapperText.find('input[type="text"]').attributes('autocomplete')).toBeUndefined();

      const wrapperEmail = mountInput(TextInput, { type: 'email', modelValue: '' });
      expect(wrapperEmail.find('input[type="email"]').attributes('autocomplete')).toBeUndefined();

      const wrapperTel = mountInput(TextInput, { type: 'tel', modelValue: '' });
      expect(wrapperTel.find('input[type="tel"]').attributes('autocomplete')).toBeUndefined();

      const wrapperPassword = mountInput(TextInput, { type: 'password', modelValue: '' });
      expect(wrapperPassword.find('input[type="password"]').attributes('autocomplete')).toBe('new-password');
    });

    it('tel mask and inputmode work together with password reveal toggle in adjacent fields', async () => {
      // Test tel with mask
      const wrapperTel = mountInput(TextInput, {
        type: 'tel',
        modelValue: '',
        mask: '(999) 999-9999'
      });
      const telInput = wrapperTel.find('input[type="tel"]');
      await telInput.setValue('5551234');
      expectEmit(wrapperTel, 'update:modelValue', '(555) 123-4');
      expect(telInput.attributes('inputmode')).toBe('tel');

      // Test password with toggle
      const wrapperPassword = mountInput(TextInput, { type: 'password', modelValue: '' });
      expect(wrapperPassword.find('button').exists()).toBe(true);
    });
  });
});
