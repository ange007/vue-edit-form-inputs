import { describe, it, expect, beforeEach } from 'vitest';
import { mountInput, expectEmit } from '../../helpers/mountInput';
import TextInput from '../../../../src/components/inputs/text/index.vue';
import { isPhone, validationRules } from '../../../../src/utils/helpers';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';

// ─── Tel input renders inputmode="tel" ────────────────────────────────────

describe('Tel input', () => {
  it('renders inputmode="tel" for type="tel"', () => {
    const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
    const input = wrapper.find('input[type="tel"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('inputmode')).toBe('tel');
  });

  it('does NOT render inputmode for other text types', () => {
    const wrapper = mountInput(TextInput, { type: 'text', modelValue: '' });
    const input = wrapper.find('input[type="text"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('inputmode')).toBeUndefined();
  });

  it('renders type="tel" on the native input', () => {
    const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
    expect(wrapper.find('input[type="tel"]').exists()).toBe(true);
  });

  it('emits update:modelValue on user input', async () => {
    const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
    const input = wrapper.find('input[type="tel"]');
    await input.setValue('5551234');
    expectEmit(wrapper, 'update:modelValue', '5551234');
  });
});

// ─── Mask formatting on typed value ───────────────────────────────────────

describe('Tel input mask', () => {
  it('applies mask when typing digits', async () => {
    const wrapper = mountInput(TextInput, {
      type: 'tel',
      modelValue: '',
      mask: '(999) 999-9999'
    });
    const input = wrapper.find('input[type="tel"]');
    await input.setValue('5551234');
    expectEmit(wrapper, 'update:modelValue', '(555) 123-4');
  });

  it('does not format when no mask is set', async () => {
    const wrapper = mountInput(TextInput, { type: 'tel', modelValue: '' });
    const input = wrapper.find('input[type="tel"]');
    await input.setValue('5551234');
    expectEmit(wrapper, 'update:modelValue', '5551234');
  });

  it('ignores non-digit characters in the typed value', async () => {
    const wrapper = mountInput(TextInput, {
      type: 'tel',
      modelValue: '',
      mask: '(999) 999-9999'
    });
    const input = wrapper.find('input[type="tel"]');
    await input.setValue('555-123-4');
    expectEmit(wrapper, 'update:modelValue', '(555) 123-4');
  });

  it('emits empty value when mask set but value empty', async () => {
    const wrapper = mountInput(TextInput, {
      type: 'tel',
      modelValue: '',
      mask: '(999) 999-9999'
    });
    const input = wrapper.find('input[type="tel"]');
    await input.setValue('');
    expectEmit(wrapper, 'update:modelValue', '');
  });
});

// ─── Phone validation rule ────────────────────────────────────────────────

describe('phone validation rule', () => {
  it('accepts valid phone numbers', () => {
    expect(isPhone('+1 555-123-4567')).toBe(true);
    expect(isPhone('5551234567')).toBe(true);
    expect(isPhone('(555) 123-4567')).toBe(true);
    expect(isPhone('555.123.4567')).toBe(true);
  });

  it('rejects clearly invalid strings', () => {
    expect(isPhone('abc')).toBe(false);
    expect(isPhone('123')).toBe(false); // too few digits
    expect(isPhone('1234567890123456')).toBe(false); // too many digits
  });

  it('accepts empty/null/undefined (required rule handles empties)', () => {
    expect(isPhone('')).toBe(true);
    expect(isPhone(null)).toBe(true);
    expect(isPhone(undefined)).toBe(true);
  });

  describe('exposed as a usable named rule "phone"', () => {
    let engine: ValidationEngine;

    beforeEach(() => {
      engine = new ValidationEngine();
      // Register the package rule by its name, the way a host wires it in.
      engine.registerRule('phone', validationRules.phone as any, 'Value is not a valid phone number');
    });

    it('is registered under the name "phone" and visible to the engine', () => {
      expect(engine.hasRule('phone')).toBe(true);
      expect(engine.getRules()).toContain('phone');
    });

    it('accepts a valid number through the engine', async () => {
      const result = await engine.validateValue('+1 555-123-4567', [{ name: 'phone', params: [] }]);
      expect(result.valid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('rejects an invalid number through the engine and reports the message', async () => {
      const result = await engine.validateValue('12345', [{ name: 'phone', params: [] }]);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Value is not a valid phone number');
    });

    it('parses a Laravel-style rule string ("phone") the same way', async () => {
      const valid = await engine.validateValue('5551234567', 'phone');
      expect(valid.valid).toBe(true);

      const invalid = await engine.validateValue('nope', 'phone');
      expect(invalid.valid).toBe(false);
    });
  });
});
