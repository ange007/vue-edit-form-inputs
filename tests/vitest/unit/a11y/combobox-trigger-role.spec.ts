/**
 * efi-a11y-combobox-label-and-focus stage 2, sub-stage 1: the combobox role and
 * expanded state must live on the trigger (.ss-control), not on the outer
 * .ss-wrapper. Screen readers resolve the labelled input to the role=combobox
 * element; a wrapper role covers chips, clear button and listbox and reports
 * aria-expanded for elements that are not the combobox.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ComboboxInput from '../../../../src/components/inputs/select-search/index.vue';

const options = [
  { value: 'a', text: 'Apple' },
  { value: 'b', text: 'Banana' }
];

function mountCombobox(modelValue: any = null) {
  return mount(ComboboxInput, {
    props: { id: 'input_worker_id_0', items: options, modelValue }
  });
}

describe('ComboboxInput — combobox role and aria-expanded on the trigger', () => {
  it('closed: .ss-control carries role=combobox and aria-expanded=false', () => {
    const w = mountCombobox();
    const trigger = w.find('.ss-control');
    expect(trigger.attributes('role')).toBe('combobox');
    expect(trigger.attributes('aria-expanded')).toBe('false');
  });

  it('wrapper no longer carries role=combobox (or aria-expanded)', () => {
    const w = mountCombobox();
    const wrapper = w.find('.ss-wrapper');
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.attributes('role')).toBeUndefined();
    expect(wrapper.attributes('aria-expanded')).toBeUndefined();
  });

  it('open: .ss-control aria-expanded is true', async () => {
    const w = mountCombobox();
    await w.find('.ss-control').trigger('mousedown');
    expect(w.find('.ss-control').attributes('aria-expanded')).toBe('true');
  });

  it('closing after selection returns .ss-control aria-expanded to false', async () => {
    const w = mountCombobox();
    await w.find('.ss-control').trigger('mousedown');
    await w.findAll('li.ss-option')[0].trigger('mousedown');
    expect(w.find('.ss-control').attributes('aria-expanded')).toBe('false');
  });
});
