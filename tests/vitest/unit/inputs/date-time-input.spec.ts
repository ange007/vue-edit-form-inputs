import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import DateTimeInput from '../../../../src/components/inputs/date-time/index.vue';

describe('DateTimeInput', () => {
  it('renders datetime-local input', () => {
    const w = mount(DateTimeInput, { props: { modelValue: null } });
    expect(w.find('input[type="datetime-local"]').exists()).toBe(true);
  });

  it('binds modelValue to input value', () => {
    const w = mount(DateTimeInput, { props: { modelValue: '2026-04-25T14:30' } });
    expect((w.find('input').element as HTMLInputElement).value).toBe('2026-04-25T14:30');
  });

  it('renders empty when modelValue is null', () => {
    const w = mount(DateTimeInput, { props: { modelValue: null } });
    expect((w.find('input').element as HTMLInputElement).value).toBe('');
  });

  it('emits update:modelValue on input', async () => {
    const w = mount(DateTimeInput, { props: { modelValue: null } });
    await w.find('input').setValue('2026-12-31T23:59');
    expect(w.emitted('update:modelValue')![0][0]).toBe('2026-12-31T23:59');
  });

  it('emits change on change event', async () => {
    const w = mount(DateTimeInput, { props: { modelValue: null } });
    await w.find('input').trigger('change');
    expect(w.emitted('change')).toBeTruthy();
  });

  it('respects disabled prop', () => {
    const w = mount(DateTimeInput, { props: { modelValue: null, disabled: true } });
    expect((w.find('input').element as HTMLInputElement).disabled).toBe(true);
  });

  it('respects min and max attributes', () => {
    const w = mount(DateTimeInput, { props: { modelValue: null, min: '2026-01-01T00:00', max: '2026-12-31T23:59' } });
    expect(w.find('input').attributes('min')).toBe('2026-01-01T00:00');
    expect(w.find('input').attributes('max')).toBe('2026-12-31T23:59');
  });
});
