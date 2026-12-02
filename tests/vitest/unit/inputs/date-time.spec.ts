import { describe, it, expect } from 'vitest';
import { mountInput } from '../../helpers/mountInput';
import DateInput from '../../../../src/components/inputs/date/index.vue';
import TimeInput from '../../../../src/components/inputs/time/index.vue';

// ─── DateInput ─────────────────────────────────────────────────────────────────

describe('DateInput', () => {
  it('renders a date input in native mode', () => {
    const wrapper = mountInput(DateInput, { modelValue: '2024-01-15' });
    const input = wrapper.find('input[type="date"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('value')).toBe('2024-01-15');
  });

  it('emits update:modelValue when date changes', async () => {
    const wrapper = mountInput(DateInput, { modelValue: '' });
    await wrapper.find('input[type="date"]').setValue('2024-06-30');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
  });

  it('disables the date input when disabled=true', () => {
    const wrapper = mountInput(DateInput, { modelValue: '', disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });

  it('sets readonly on the date input', () => {
    const wrapper = mountInput(DateInput, { modelValue: '', readonly: true });
    expect(wrapper.find('input').attributes('readonly')).toBeDefined();
  });

  it('renders with empty modelValue without error', () => {
    const wrapper = mountInput(DateInput, { modelValue: null });
    expect(wrapper.find('input[type="date"]').exists()).toBe(true);
  });
});

// ─── TimeInput ─────────────────────────────────────────────────────────────────

describe('TimeInput', () => {
  it('renders a time input in native mode', () => {
    const wrapper = mountInput(TimeInput, { modelValue: '10:30' });
    const input = wrapper.find('input[type="time"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('value')).toBe('10:30');
  });

  it('emits update:modelValue when time changes', async () => {
    const wrapper = mountInput(TimeInput, { modelValue: '' });
    await wrapper.find('input[type="time"]').setValue('14:45');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
  });

  it('disables the time input when disabled=true', () => {
    const wrapper = mountInput(TimeInput, { modelValue: '', disabled: true });
    expect(wrapper.find('input').element.disabled).toBe(true);
  });

  it('sets readonly on the time input', () => {
    const wrapper = mountInput(TimeInput, { modelValue: '', readonly: true });
    expect(wrapper.find('input').attributes('readonly')).toBeDefined();
  });

  it('renders with empty modelValue without error', () => {
    const wrapper = mountInput(TimeInput, { modelValue: null });
    expect(wrapper.find('input[type="time"]').exists()).toBe(true);
  });
});

// ─── DateInput — date-time fallback without FlatPickr ───────────────────────────

describe('DateInput — date-time fallback (no FlatPickr)', () => {
  it('renders datetime-local input with type="date-time"', () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: null });
    const input = wrapper.find('input[type="datetime-local"]');
    expect(input.exists()).toBe(true);
  });

  it('normalizes server YYYY-MM-DD HH:mm:ss to YYYY-MM-DDTHH:mm for datetime-local', () => {
    const wrapper = mountInput(DateInput, {
      type: 'date-time',
      modelValue: '2026-04-25 14:30:00'
    });
    const input = wrapper.find('input[type="datetime-local"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('value')).toBe('2026-04-25T14:30');
  });

  it('normalizes server YYYY-MM-DD HH:mm to YYYY-MM-DDTHH:mm for datetime-local', () => {
    const wrapper = mountInput(DateInput, {
      type: 'date-time',
      modelValue: '2026-04-25 14:30'
    });
    const input = wrapper.find('input[type="datetime-local"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('value')).toBe('2026-04-25T14:30');
  });

  it('passes through a value that already has T separator unchanged', () => {
    const wrapper = mountInput(DateInput, {
      type: 'date-time',
      modelValue: '2026-04-25T14:30'
    });
    const input = wrapper.find('input[type="datetime-local"]');
    expect(input.attributes('value')).toBe('2026-04-25T14:30');
  });

  it('renders empty when modelValue is null', () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: null });
    const input = wrapper.find('input[type="datetime-local"]');
    expect(input.exists()).toBe(true);
    expect(input.attributes('value')).toBe('');
  });
});
