import { describe, it, expect } from 'vitest';
import { mountInput, expectEmit } from '../../helpers/mountInput';
import TextInput from '../../../../src/components/inputs/text/index.vue';
import TextareaInput from '../../../../src/components/inputs/textarea/index.vue';
import NumberInput from '../../../../src/components/inputs/number/index.vue';
import RangeInput from '../../../../src/components/inputs/range/index.vue';
import SpinNumberInput from '../../../../src/components/inputs/spin-number/index.vue';

// ─── TextInput ─────────────────────────────────────────────────────────────────

describe('TextInput', () => {
  it('renders a text input in native mode', () => {
    const wrapper = mountInput(TextInput, { modelValue: 'hello' });
    const input = wrapper.find('input[type="text"]');
    expect(input.exists()).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe('hello');
  });

  it('emits update:modelValue on user input', async () => {
    const wrapper = mountInput(TextInput, { modelValue: '' });
    const input = wrapper.find('input[type="text"]');
    await input.setValue('new value');
    expectEmit(wrapper, 'update:modelValue', 'new value');
  });

  it('disables the input when disabled=true', () => {
    const wrapper = mountInput(TextInput, { modelValue: '', disabled: true });
    expect((wrapper.find('input').element as HTMLInputElement).disabled).toBe(true);
  });

  it('sets placeholder on the native input', () => {
    const wrapper = mountInput(TextInput, { modelValue: '', placeholder: 'Enter text' });
    expect(wrapper.find('input').attributes('placeholder')).toBe('Enter text');
  });

  it('sets readonly on the native input', () => {
    const wrapper = mountInput(TextInput, { modelValue: '', readonly: true });
    expect(wrapper.find('input').attributes('readonly')).toBeDefined();
  });
});

// ─── TextareaInput ─────────────────────────────────────────────────────────────

describe('TextareaInput', () => {
  it('renders a textarea in native mode', () => {
    const wrapper = mountInput(TextareaInput, { modelValue: 'text' });
    const ta = wrapper.find('textarea');
    expect(ta.exists()).toBe(true);
    expect(ta.element.value).toBe('text');
  });

  it('emits update:modelValue on user input', async () => {
    const wrapper = mountInput(TextareaInput, { modelValue: '' });
    await wrapper.find('textarea').setValue('typed text');
    expectEmit(wrapper, 'update:modelValue', 'typed text');
  });

  it('disables the textarea when disabled=true', () => {
    const wrapper = mountInput(TextareaInput, { modelValue: '', disabled: true });
    expect(wrapper.find('textarea').element.disabled).toBe(true);
  });
});

// ─── NumberInput ───────────────────────────────────────────────────────────────

describe('NumberInput', () => {
  it('renders a number input in native mode', () => {
    const wrapper = mountInput(NumberInput, { modelValue: 42 });
    const input = wrapper.find('input[type="number"]');
    expect(input.exists()).toBe(true);
    expect(Number((input.element as HTMLInputElement).value)).toBe(42);
  });

  it('emits numeric update:modelValue on change', async () => {
    const wrapper = mountInput(NumberInput, { modelValue: 0 });
    const input = wrapper.find('input[type="number"]');
    await input.setValue('7');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(Number(emitted![0][0])).toBe(7);
  });

  it('disables the input when disabled=true', () => {
    const wrapper = mountInput(NumberInput, { modelValue: 0, disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });
});

// ─── RangeInput ────────────────────────────────────────────────────────────────

describe('RangeInput', () => {
  it('renders a range input in native mode', () => {
    const wrapper = mountInput(RangeInput, { modelValue: 50 });
    const input = wrapper.find('input[type="range"]');
    expect(input.exists()).toBe(true);
    expect(Number((input.element as HTMLInputElement).value)).toBe(50);
  });

  it('emits update:modelValue when slider moves', async () => {
    const wrapper = mountInput(RangeInput, { modelValue: 0 });
    const input = wrapper.find('input[type="range"]');
    await input.setValue('75');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted).toBeTruthy();
    expect(Number(emitted![0][0])).toBe(75);
  });

  it('disables the range input when disabled=true', () => {
    const wrapper = mountInput(RangeInput, { modelValue: 0, disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });
});

// ─── SpinNumberInput ───────────────────────────────────────────────────────────

describe('SpinNumberInput', () => {
  it('renders a number input in native mode', () => {
    const wrapper = mountInput(SpinNumberInput, { modelValue: 3 });
    const input = wrapper.find('input[type="number"]');
    expect(input.exists()).toBe(true);
  });

  it('emits update:modelValue on change', async () => {
    const wrapper = mountInput(SpinNumberInput, { modelValue: 1 });
    const input = wrapper.find('input[type="number"]');
    await input.setValue('5');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
  });

  it('disables the input when disabled=true', () => {
    const wrapper = mountInput(SpinNumberInput, { modelValue: 0, disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });
});
