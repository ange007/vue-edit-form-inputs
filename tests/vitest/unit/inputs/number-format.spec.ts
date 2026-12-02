/**
 * efi-feature-missing-inputs-s6-number-locale-currency stage 3: integration —
 * locale-aware formatting combined with currency affixes.
 *
 * Stages 1 and 2 proved each half in isolation (locale separators in
 * number-format-locale.spec.ts; prefix/suffix placement in
 * number-currency-affix.spec.ts). This spec pins how they compose:
 *
 *   displayedValue = <currencyPrefix><locale-formatted number><currencySuffix>
 *
 * with the affixed string as display only — the controlled model and every
 * emitted update stay strictly numeric.
 *
 * Display is asserted on the `displayedValue` computed, the same contract
 * stages 1/2 pinned: the native adapter renders `<input type="number">`, and
 * number-typed DOM inputs sanitize out grouping separators and currency
 * characters, so only plain-numeric displays survive to the DOM element.
 * The DOM assertions below cover exactly that well-defined case.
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

/** The single <input> the native adapter renders. */
const inputOf = (wrapper: ReturnType<typeof mount>) => wrapper.find('input');

describe('NumberInput: locale separators + currency affixes compose into the displayed value', () => {
  it('wraps the en-US formatted value with a $ prefix and USD suffix', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'en-US',
      currencyPrefix: '$',
      currencySuffix: 'USD'
    });
    await wrapper.vm.$nextTick();

    const vm = wrapper.vm as any;

    // Locale formatting and affix placement compose: $ [1,234.5] USD
    expect(vm.formattedValue).toBe('1,234.5');
    expect(vm.displayedValue).toBe('$1,234.5USD');
    // Placement: prefix before, suffix after, locale-formatted body between.
    expect(vm.displayedValue.startsWith('$')).toBe(true);
    expect(vm.displayedValue.endsWith('USD')).toBe(true);
    expect(vm.displayedValue.slice(1, -3)).toBe(vm.formattedValue);
  });

  it('keeps the same affix placement under de-DE separators', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'de-DE',
      currencyPrefix: '\u20ac ',
      currencySuffix: ' USD'
    });
    await wrapper.vm.$nextTick();

    // de-DE: 1234.5 -> 1.234,5 ; affixes sit around the locale-formatted body.
    expect((wrapper.vm as any).formattedValue).toBe('1.234,5');
    expect((wrapper.vm as any).displayedValue).toBe('\u20ac 1.234,5 USD');
  });

  it('recomposes the display when the locale changes reactively, affixes intact', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'en-US',
      currencyPrefix: '\u20ac ',
      currencySuffix: ' USD'
    });
    await wrapper.vm.$nextTick();

    expect((wrapper.vm as any).displayedValue).toBe('\u20ac 1,234.5 USD');

    await wrapper.setProps({ locale: 'de-DE' });
    await wrapper.vm.$nextTick();

    expect((wrapper.vm as any).displayedValue).toBe('\u20ac 1.234,5 USD');
    // Only the display re-formats; the model payload is untouched.
    expect(wrapper.props('modelValue')).toBe(1234.5);
  });
});

describe('NumberInput: affixes render only when non-empty', () => {
  it('renders only the prefix when the suffix is empty', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'en-US',
      currencyPrefix: '$'
    });
    await wrapper.vm.$nextTick();

    expect(wrapper.props('currencySuffix')).toBe('');
    expect((wrapper.vm as any).displayedValue).toBe('$1,234.5');
  });

  it('renders only the suffix when the prefix is empty', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'en-US',
      currencySuffix: '\u20ac'
    });
    await wrapper.vm.$nextTick();

    expect((wrapper.vm as any).displayedValue).toBe('1,234.5\u20ac');
  });

  it('renders no affix characters when both are empty (defaults)', async () => {
    const wrapper = mountNumber({ modelValue: 1234.5, locale: 'en-US' });
    await wrapper.vm.$nextTick();

    expect(wrapper.props('currencyPrefix')).toBe('');
    expect(wrapper.props('currencySuffix')).toBe('');

    // Empty affixes fall back to the plain formatted value — nothing extra.
    expect((wrapper.vm as any).displayedValue).toBe('1,234.5');
    expect((wrapper.vm as any).displayedValue).toBe((wrapper.vm as any).formattedValue);
  });
});

describe('NumberInput: formatting edge values with affixes', () => {
  it('formats zero with affixes', async () => {
    const wrapper = mountNumber({
      modelValue: 0,
      locale: 'en-US',
      currencyPrefix: '$',
      currencySuffix: 'USD'
    });
    await wrapper.vm.$nextTick();

    expect((wrapper.vm as any).formattedValue).toBe('0');
    expect((wrapper.vm as any).displayedValue).toBe('$0USD');
  });

  it('keeps the sign attached to the number, affixes around it', async () => {
    const wrapper = mountNumber({
      modelValue: -1234.5,
      locale: 'en-US',
      currencyPrefix: '$',
      currencySuffix: 'USD'
    });
    await wrapper.vm.$nextTick();

    expect((wrapper.vm as any).formattedValue).toBe('-1,234.5');
    expect((wrapper.vm as any).displayedValue).toBe('$-1,234.5USD');
  });

  it('still renders a non-empty prefix for a null model (affixes are not value-conditional)', async () => {
    const wrapper = mountNumber({
      modelValue: null,
      locale: 'en-US',
      currencyPrefix: '$'
    });
    await wrapper.vm.$nextTick();

    // No numeric body: the prefix renders alone, per the non-empty-affix rule.
    expect((wrapper.vm as any).formattedValue).toBe('');
    expect((wrapper.vm as any).displayedValue).toBe('$');
  });
});

describe('NumberInput: the controlled model stays numeric through input', () => {
  it('defaults to en-US locale when the locale prop is omitted', async () => {
    const wrapper = mountNumber({ modelValue: 1234.5 });
    await wrapper.vm.$nextTick();

    expect(wrapper.props('locale')).toBe('en-US');
    expect((wrapper.vm as any).formattedValue).toBe('1,234.5');
  });

  it('keeps the numeric model and emits a numeric payload on input', async () => {
    const wrapper = mountNumber({
      modelValue: 1234.5,
      locale: 'en-US',
      currencyPrefix: '$',
      currencySuffix: 'USD'
    });
    await wrapper.vm.$nextTick();

    // Display is affixed + formatted, but the bound model is still the raw number.
    expect(wrapper.props('modelValue')).toBe(1234.5);

    await inputOf(wrapper).setValue('56');

    // The emitted payload is the parsed number — affixes/separators never
    // reach the model through the v-model contract.
    expect(wrapper.emitted('update:modelValue')).toEqual([[56]]);
    expect(wrapper.props('modelValue')).toBe(1234.5); // still controlled, unchanged
  });

  it('emits a plain number when typing alongside displayed affixes', async () => {
    const wrapper = mountNumber({
      modelValue: null,
      locale: 'en-US',
      currencyPrefix: '$',
      currencySuffix: 'USD'
    });
    await wrapper.vm.$nextTick();

    await inputOf(wrapper).setValue('42');

    expect(wrapper.emitted('update:modelValue')).toEqual([[42]]);
  });

  it('shows the plain numeric display in the DOM when no separators or affixes are involved', async () => {
    const withValue = mountNumber({ modelValue: 42, locale: 'en-US' });
    await withValue.vm.$nextTick();
    // No grouping separators in "42" -> the number-typed DOM keeps it verbatim.
    expect(inputOf(withValue).element.value).toBe('42');

    const withNull = mountNumber({ modelValue: null, locale: 'en-US' });
    await withNull.vm.$nextTick();
    expect(inputOf(withNull).element.value).toBe('');
  });
});
