/**
 * efi-input-number-clamps-while-typing, stage 2: the number input wrapper
 * (`inputs/number/index.vue`) emits exactly ONE value event per keystroke.
 *
 * The bug this spec pins: `handleInput` fired both `update:modelValue` and a
 * duplicate `input` for every keystroke. The wrapper's consumers (the
 * bootstrap-vue adapter, the inline native `<input>`) deliver the value
 * upward as `update:modelValue`; the second `input` emit was pure noise —
 * it doubled the per-keystroke updates and, in the host form, could write the
 * field value twice.
 *
 * Stage-2 contract (inputs/number/index.vue):
 * - one keystroke  -> exactly one `update:modelValue` with the numeric value,
 *   and no `input` emit at all.
 *
 * The wrapper is mounted in `native` mode (no adapter pack is imported in the
 * test env), so its inline `<input type="number">` fallback is what receives
 * the keystrokes. Typing "1" then "15" yields `1` then `15`.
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

describe('NumberInput wrapper emits one update per keystroke', () => {
  it('emits only update:modelValue for each keystroke (no duplicate input)', async () => {
    const wrapper = mountNumber({ min: 10 });
    const input = wrapper.find('input[type="number"]');
    expect(input.exists()).toBe(true);

    // First keystroke: type "1".
    await input.setValue('1');

    // Second keystroke: extend to "15".
    await input.setValue('15');

    const updates = wrapper.emitted('update:modelValue');
    expect(updates).toEqual([[1], [15]]);

    // Total emit count must equal the number of setValue calls (2): a regression
    // that emits twice with identical payloads would still pass the sequence
    // check above, but fails here.
    expect(wrapper.emitted('update:modelValue')!.length).toBe(2);

    // The duplicate `input` emit is gone: one keystroke emits exactly one value event.
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('never emits input even for a single keystroke', async () => {
    const wrapper = mountNumber();
    const input = wrapper.find('input[type="number"]');

    await input.setValue('7');

    expect(wrapper.emitted('update:modelValue')).toEqual([[7]]);
    expect(wrapper.emitted('input')).toBeUndefined();
  });

  it('still emits change on commit', async () => {
    const wrapper = mountNumber({ min: 10 });
    const input = wrapper.find('input[type="number"]');
    const el = input.element as HTMLInputElement;

    // Set the DOM value directly (no Vue event, so nothing else fires), then
    // commit with a bare `change`.
    el.value = '12';
    input.trigger('change');

    expect(wrapper.emitted('change')).toEqual([[12]]);
  });
});
