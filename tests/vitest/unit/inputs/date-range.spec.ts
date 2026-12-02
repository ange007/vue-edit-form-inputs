import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import DateRangeInput from '../../../../src/components/inputs/date-range/index.vue';

describe('DateRangeInput', () => {
  it('renders two date inputs', () => {
    const w = mount(DateRangeInput, { props: { modelValue: null } });
    const inputs = w.findAll('input[type="date"]');
    expect(inputs).toHaveLength(2);
  });

  it('binds start and end values from modelValue object', () => {
    const w = mount(DateRangeInput, { props: { modelValue: { start: '2026-01-01', end: '2026-12-31' } } });
    const inputs = w.findAll('input[type="date"]');
    expect((inputs[0].element as HTMLInputElement).value).toBe('2026-01-01');
    expect((inputs[1].element as HTMLInputElement).value).toBe('2026-12-31');
  });

  it('renders empty values when modelValue is null', () => {
    const w = mount(DateRangeInput, { props: { modelValue: null } });
    const inputs = w.findAll('input[type="date"]');
    expect((inputs[0].element as HTMLInputElement).value).toBe('');
    expect((inputs[1].element as HTMLInputElement).value).toBe('');
  });

  it('emits update:modelValue with {start, end} on start input', async () => {
    const w = mount(DateRangeInput, { props: { modelValue: { start: '', end: '2026-06-30' } } });
    const startInput = w.findAll('input[type="date"]')[0];
    await startInput.setValue('2026-01-15');
    expect(w.emitted('update:modelValue')![0][0]).toEqual({ start: '2026-01-15', end: '2026-06-30' });
  });

  it('emits update:modelValue with {start, end} on end input', async () => {
    const w = mount(DateRangeInput, { props: { modelValue: { start: '2026-01-01', end: '' } } });
    const endInput = w.findAll('input[type="date"]')[1];
    await endInput.setValue('2026-12-31');
    expect(w.emitted('update:modelValue')![0][0]).toEqual({ start: '2026-01-01', end: '2026-12-31' });
  });

  it('flags is-invalid class when start > end', () => {
    const w = mount(DateRangeInput, { props: { modelValue: { start: '2026-12-31', end: '2026-01-01' } } });
    const inputs = w.findAll('input[type="date"]');
    expect(inputs[0].classes()).toContain('is-invalid');
    expect(inputs[1].classes()).toContain('is-invalid');
  });

  it('disables both inputs when disabled=true', () => {
    const w = mount(DateRangeInput, { props: { modelValue: null, disabled: true } });
    const inputs = w.findAll('input[type="date"]');
    expect((inputs[0].element as HTMLInputElement).disabled).toBe(true);
    expect((inputs[1].element as HTMLInputElement).disabled).toBe(true);
  });

  it('uses startValue as min for end input', () => {
    const w = mount(DateRangeInput, { props: { modelValue: { start: '2026-06-15', end: '' } } });
    const endInput = w.findAll('input[type="date"]')[1];
    expect(endInput.attributes('min')).toBe('2026-06-15');
  });

  it('uses endValue as max for start input', () => {
    const w = mount(DateRangeInput, { props: { modelValue: { start: '', end: '2026-06-15' } } });
    const startInput = w.findAll('input[type="date"]')[0];
    expect(startInput.attributes('max')).toBe('2026-06-15');
  });
});
