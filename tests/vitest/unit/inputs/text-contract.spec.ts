/**
 * efi-input-small-contract-bugs, stage 3: the trim prop.
 *
 * Pinned contract:
 * - `TextInput` applies its `trim` prop to emitted values: `update:modelValue`
 *   and `change` carry surrounding whitespace stripped on the native path;
 *   without `trim` values pass through raw.
 */
import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';

import TextInput from '../../../../src/components/inputs/text/index.vue';

const mountNative = (extra: Record<string, unknown> = {}) =>
  mount(TextInput, {
    props: { modelValue: null, ...extra }
  });

describe('TextInput — trim prop strips surrounding whitespace on emitted values', () => {
  it('trims update:modelValue on the native fallback path', async () => {
    const wrapper = mountNative({ trim: true, modelValue: '  x  ' });
    const input = wrapper.find('input');
    await input.setValue('  hello  ');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe('hello');
  });

  it('trims change on the native fallback path', async () => {
    const wrapper = mountNative({ trim: true, modelValue: '' });
    const input = wrapper.find('input');
    await input.setValue(' padded ');
    const emitted = wrapper.emitted('change');
    expect(emitted).toBeTruthy();
    expect(emitted![0][0]).toBe('padded');
  });

  it('does not touch internal whitespace and leaves values raw without trim', async () => {
    const trimmed = mountNative({ trim: true, modelValue: '' });
    await trimmed.find('input').setValue('  a   b  ');
    expect(trimmed.emitted('update:modelValue')![0][0]).toBe('a   b');

    const raw = mountNative({ modelValue: '' });
    await raw.find('input').setValue('  raw  ');
    expect(raw.emitted('update:modelValue')![0][0]).toBe('  raw  ');
  });
});
