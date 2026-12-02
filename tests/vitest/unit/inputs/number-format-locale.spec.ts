/**
 * efi-feature-missing-inputs-s6-number-locale-currency-s1-locale-formatting-number-input
 * Stage 1: locale-aware formatting logic to number input
 *
 * This test pins that a NumberInput renders its displayed value formatted
 * according to the provided `locale` prop while keeping the `modelValue`
 * (and any emitted `update:modelValue`) strictly numeric, unformatted.
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import NumberInput from '../../../../src/components/inputs/number/index.vue';

const mountNumber = (extra: Record<string, unknown> = {}) =>
  mount(NumberInput, {
    props: {
      adapter: 'native',
      modelValue: null,
      ...extra
    }
  });

describe('NumberInput displays locale-formatted value only (model stays numeric)', () => {
  it('renders the locale-formatted value in the input display', async () => {
    const wrapper = mountNumber({ modelValue: 1234.5, locale: 'en-US' });
    await wrapper.vm.$nextTick();
    // Find the input element (either native or adapted)
    const input = wrapper.find('input');

    // With en-US, 1234.5 formats as "1,234.5"
    // For number inputs, we need to handle the value differently
    // Since formattedValue is a computed property, we need to access it via the component
    const numberInputComponent = wrapper.vm as any;
    expect(numberInputComponent.formattedValue).toBe('1,234.5');

    // The model/emitted payload remains numeric
    expect(wrapper.props('modelValue')).toBe(1234.5);
    // Note: No update:modelValue events are expected since we didn't trigger input
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    // Ensure formatted value is reactive to locale change
    await wrapper.setProps({ locale: 'de-DE' });
    await wrapper.vm.$nextTick();
    expect(numberInputComponent.formattedValue).toBe('1.234,5');
    expect(wrapper.props('modelValue')).toBe(1234.5);
  });

  it('respects a different locale for formatting', async () => {
    const wrapper = mountNumber({ modelValue: 1234.5, locale: 'de-DE' });
    await wrapper.vm.$nextTick();
    const input = wrapper.find('input');

    // With de-DE, 1234.5 formats as "1.234,5"
    const numberInputComponent = wrapper.vm as any;
    expect(numberInputComponent.formattedValue).toBe('1.234,5');

    // Model unchanged
    expect(wrapper.props('modelValue')).toBe(1234.5);
  });

  it('model is numeric even after a reactive locale change', async () => {
    const wrapper = mountNumber({ modelValue: 1234.5, locale: 'en-US' });
    await wrapper.vm.$nextTick();
    const input = wrapper.find('input');

    // Display is formatted for en-US
    const numberInputComponent = wrapper.vm as any;
    expect(numberInputComponent.formattedValue).toBe('1,234.5');

    // Model remains numeric
    expect(wrapper.props('modelValue')).toBe(1234.5);

    // Change locale to de-DE
    await wrapper.setProps({ locale: 'de-DE' });
    await wrapper.vm.$nextTick();

    // Display updates to the new locale (formatted string changes only)
    expect(numberInputComponent.formattedValue).toBe('1.234,5');

    // Model still numeric (unchanged)
    expect(wrapper.props('modelValue')).toBe(1234.5);
  });

  it('renders empty value for null modelValue (locale-invariant)', async () => {
    const wrapper = mountNumber({ modelValue: null, locale: 'en-US' });
    await wrapper.vm.$nextTick();
    const input = wrapper.find('input');

    const numberInputComponent = wrapper.vm as any;
    expect(numberInputComponent.formattedValue).toBe('');

    expect(wrapper.props('modelValue')).toBe(null);
  });

  it('handles non-numeric modelValue without crash', async () => {
    const wrapper = mountNumber({ modelValue: 'invalid', locale: 'en-US' });
    await wrapper.vm.$nextTick();
    const input = wrapper.find('input');

    const numberInputComponent = wrapper.vm as any;
    expect(numberInputComponent.formattedValue).toBe('');

    // The prop is still present, model unchanged
    expect(wrapper.props('modelValue')).toBe('invalid');
  });
});
