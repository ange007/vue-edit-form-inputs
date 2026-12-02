/**
 * ComboboxInput — native searchable combobox for `combobox` type.
 * Replaces the old plain-<select> wrapper. External SelectSearchPlugin still
 * available for advanced AJAX/custom-handle use cases.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ComboboxInput from '../../../../src/components/inputs/select-search/index.vue';
const SelectSearchInput = ComboboxInput;

const options = [
  { value: 'ua', text: 'Ukraine' },
  { value: 'us', text: 'United States' },
  { value: 'de', text: 'Germany' }
];

describe('SelectSearchInput — rendering', () => {
  it('renders combobox trigger', () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null } });
    expect(w.find('.ss-control').attributes('role')).toBe('combobox');
  });

  it('renders filter input', () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null } });
    expect(w.find('input.ss-filter').exists()).toBe(true);
  });

  it('renders option text when open', async () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null } });
    await w.find('.ss-control').trigger('mousedown');
    const text = w.text();
    expect(text).toContain('Ukraine');
    expect(text).toContain('United States');
    expect(text).toContain('Germany');
  });

  it('binds modelValue as selected label when closed', () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: 'ua' } });
    expect(w.find('.ss-single-value').text()).toBe('Ukraine');
  });

  it('renders empty label when modelValue is null', () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null } });
    expect(w.find('.ss-single-value').exists()).toBe(false);
  });

  it('handles string-only options array', async () => {
    const w = mount(SelectSearchInput, { props: { items: ['a', 'b', 'c'], modelValue: null } });
    await w.find('.ss-control').trigger('mousedown');
    expect(w.findAll('li.ss-option')).toHaveLength(3);
  });

  it('shows placeholder in filter input when no selection', () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null, placeholder: 'Pick one...' } });
    expect(w.find('input.ss-filter').attributes('placeholder')).toBe('Pick one...');
  });
});

describe('SelectSearchInput — emits', () => {
  it('emits update:modelValue when option selected', async () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null } });
    await w.find('.ss-control').trigger('mousedown');
    await w.findAll('li.ss-option')[0].trigger('mousedown');
    expect(w.emitted('update:modelValue')![0][0]).toBe('ua');
  });

  it('emits change when option selected', async () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null } });
    await w.find('.ss-control').trigger('mousedown');
    await w.findAll('li.ss-option')[1].trigger('mousedown');
    expect(w.emitted('change')).toBeTruthy();
  });

  it('emits all 3 events on selection', async () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null } });
    await w.find('.ss-control').trigger('mousedown');
    await w.findAll('li.ss-option')[2].trigger('mousedown');
    expect(w.emitted('update:modelValue')).toBeTruthy();
    expect(w.emitted('change')).toBeTruthy();
    expect(w.emitted('input')).toBeTruthy();
  });
});

describe('SelectSearchInput — disabled', () => {
  it('disables filter input when disabled=true', () => {
    const w = mount(SelectSearchInput, { props: { items: options, modelValue: null, disabled: true } });
    expect((w.find('input.ss-filter').element as HTMLInputElement).disabled).toBe(true);
  });
});
