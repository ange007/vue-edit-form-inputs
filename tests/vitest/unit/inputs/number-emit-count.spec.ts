/**
 * efi-input-number-clamps-while-typing, stage 2: emit-count guard for the number
 * input wrapper (`inputs/number/index.vue`).
 *
 * Companion to `number.spec.ts`. Where that spec proves the emitted payload
 * sequence, this one additionally pins the TOTAL emit count for
 * `update:modelValue`: exactly one event per `setValue` call. A regression that
 * emits twice with identical payloads would still pass the payload-sequence
 * check, but fails the count check here.
 *
 * The wrapper is mounted in `native` mode (no adapter pack is imported in the
 * test env), so its inline `<input type="number">` fallback is what receives
 * the keystrokes.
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

describe('NumberInput wrapper emits exactly one update:modelValue per setValue', () => {
  it('emits update:modelValue once per keystroke (count matches setValue calls)', async () => {
    const wrapper = mountNumber({ min: 10 });
    const input = wrapper.find('input[type="number"]');
    expect(input.exists()).toBe(true);

    // First keystroke: type "1".
    await input.setValue('1');

    // Second keystroke: extend to "15".
    await input.setValue('15');

    const updates = wrapper.emitted('update:modelValue');
    expect(updates).toEqual([[1], [15]]);

    // Total emit count must equal the number of setValue calls (2).
    expect(wrapper.emitted('update:modelValue')!.length).toBe(2);

    // The duplicate `input` emit is gone.
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('emits update:modelValue exactly once for a single setValue', async () => {
    const wrapper = mountNumber();
    const input = wrapper.find('input[type="number"]');

    await input.setValue('7');

    expect(wrapper.emitted('update:modelValue')).toEqual([[7]]);
    expect(wrapper.emitted('update:modelValue')!.length).toBe(1);
    expect(wrapper.emitted('input')).toBeUndefined();
  });
});
