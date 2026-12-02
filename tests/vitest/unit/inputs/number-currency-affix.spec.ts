/**
 * efi-feature-missing-inputs-s6-number-locale-currency-s2-currency-prefix-suffix-props
 * Stage 2: currency prefix and suffix props for number input
 *
 * This test verifies that a NumberInput renders its displayed value with
 * optional currencyPrefix and currencySuffix props surrounding the formatted
 * value when those props are provided.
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

describe('NumberInput renders currency prefix/suffix when provided', () => {
  it('renders the formatted value with a prefix if currencyPrefix is set', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      currencyPrefix: '$',
      locale: 'en-US'
    });
    await wrapper.vm.$nextTick();

    // Ensure component props are set correctly
    expect(wrapper.props('currencyPrefix')).toBe('$');
    expect(wrapper.props('currencySuffix')).toBe('');

    // Verify computed formattedValue is correct
    expect(wrapper.vm.formattedValue).toBe('1,234.5');
    expect(wrapper.vm.displayedValue).toBe('$1,234.5');

    // Verify prefix and suffix are visible in DOM via wrapper DOM
    // The component currently renders prefix via input value, but we test computed values
    // Alternative: test that prefix is rendered as part of displayedValue
    expect(wrapper.vm.displayedValue).toContain('$');
  });

  it('renders the formatted value with a suffix if currencySuffix is set', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      currencySuffix: '€',
      locale: 'en-US'
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.props('currencySuffix')).toBe('€');
    expect(wrapper.props('currencyPrefix')).toBe('');

    expect(wrapper.vm.formattedValue).toBe('1,234.5');
    expect(wrapper.vm.displayedValue).toBe('1,234.5€');
    expect(wrapper.vm.displayedValue).toContain('€');
  });

  it('renders the formatted value with both prefix and suffix if both are set', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      currencyPrefix: 'USD ',
      currencySuffix: ' €',
      locale: 'en-US'
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.props('currencyPrefix')).toBe('USD ');
    expect(wrapper.props('currencySuffix')).toBe(' €');

    expect(wrapper.vm.formattedValue).toBe('1,234.5');
    expect(wrapper.vm.displayedValue).toBe('USD 1,234.5 €');
    expect(wrapper.vm.displayedValue).toContain('USD ');
    expect(wrapper.vm.displayedValue).toContain(' €');
  });

  it('renders the formatted value without prefix/suffix if not set (default empty)', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'en-US'
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.props('currencyPrefix')).toBe('');
    expect(wrapper.props('currencySuffix')).toBe('');

    expect(wrapper.vm.formattedValue).toBe('1,234.5');
    expect(wrapper.vm.displayedValue).toBe('1,234.5');
    expect(wrapper.vm.displayedValue).toBe(wrapper.vm.formattedValue);
  });

  it('prefix and suffix are empty by default when not provided', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'en-US'
    });
    await wrapper.vm.$nextTick();

    // Check that the props are correctly set to defaults
    expect(wrapper.props('currencyPrefix')).toBe('');
    expect(wrapper.props('currencySuffix')).toBe('');
  });

  it('prefix and suffix render appropriately with different locales', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      currencyPrefix: '€ ',
      currencySuffix: ' USD',
      locale: 'de-DE'
    });
    await wrapper.vm.$nextTick();

    // The formatted value should be different for de-DE
    expect(wrapper.vm.formattedValue).toBe('1.234,5');

    // Prefix and suffix should still be set and include in displayedValue
    expect(wrapper.props('currencyPrefix')).toBe('€ ');
    expect(wrapper.props('currencySuffix')).toBe(' USD');
    expect(wrapper.vm.displayedValue).toBe('€ 1.234,5 USD');
  });
});
