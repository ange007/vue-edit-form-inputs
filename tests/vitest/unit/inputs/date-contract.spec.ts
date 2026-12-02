import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import DateInput from '../../../../src/components/inputs/date/index.vue';

function mountInput(component: any, props: Record<string, any> = {}) {
  return mount(component, {
    props: { adapter: 'native', modelValue: null, ...props }
  });
}

// ─── native datetime-local fallback: server value normalization ─────────────

describe('DateInput — server datetime string in the native datetime-local fallback', () => {
  it('renders a native datetime-local input for type=date-time (no FlatPickr)', () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: '' });
    expect(wrapper.find('input[type="datetime-local"]').exists()).toBe(true);
  });

  it('normalizes a MySQL datetime (with seconds) to YYYY-MM-DDTHH:mm', () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: '2024-01-15 14:30:00' });
    const input = wrapper.find('input[type="datetime-local"]');
    expect(input.exists()).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe('2024-01-15T14:30');
  });

  it('normalizes a space-separated value without seconds', () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: '2024-01-15 14:30' });
    const input = wrapper.find('input[type="datetime-local"]');
    expect((input.element as HTMLInputElement).value).toBe('2024-01-15T14:30');
  });

  it('normalizes a MySQL DATETIME(fsp) value with fractional seconds', () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: '2024-01-15 14:30:00.123' });
    const input = wrapper.find('input[type="datetime-local"]');
    expect(input.exists()).toBe(true);
    expect((input.element as HTMLInputElement).value).toBe('2024-01-15T14:30');
  });

  it('passes an already-normalized T value through untouched', () => {
    const wrapper = mountInput(DateInput, { type: 'date-time', modelValue: '2024-01-15T14:30' });
    const input = wrapper.find('input[type="datetime-local"]');
    expect((input.element as HTMLInputElement).value).toBe('2024-01-15T14:30');
  });

  it('keeps a plain date value untouched for type=date', () => {
    const wrapper = mountInput(DateInput, { type: 'date', modelValue: '2024-01-15' });
    const input = wrapper.find('input[type="date"]');
    expect((input.element as HTMLInputElement).value).toBe('2024-01-15');
  });
});
