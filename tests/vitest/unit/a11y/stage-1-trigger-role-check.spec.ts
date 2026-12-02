/**
 * efi-a11y-combobox-label-and-focus stage 6: the combobox role must live on the
 * trigger (.ss-control), not on the outer .ss-wrapper. Screen readers resolve
 * the labelled input to the role=combobox element; a wrapper role covers chips,
 * clear button and listbox and reports aria-expanded for elements that are not
 * the combobox.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ComboboxInput from '../../../../src/components/inputs/select-search/index.vue';

const options = [
  { value: 'a', text: 'Apple' },
  { value: 'b', text: 'Banana' }
];

function mountCombobox(props: Record<string, any> = {}) {
  return mount(ComboboxInput, {
    props: { id: 'input_worker_id_0', items: options, ...props },
    attachTo: document.body
  });
}

describe('SelectSearch — trigger role placement', () => {
  it('open: .ss-control carries role=combobox and aria-expanded=true', async () => {
    const w = mountCombobox({ searchable: true });
    // drive component state through the exposed `open` data
    (w.vm as any).open = true;
    await w.vm.$nextTick();

    const trigger = w.find('.ss-control');
    expect(trigger.exists()).toBe(true);
    expect(trigger.attributes('role')).toBe('combobox');
    expect(trigger.attributes('aria-expanded')).toBe('true');
  });

  it('closed: .ss-control carries role=combobox and wrapper div does not', () => {
    const w = mountCombobox({ searchable: true });

    const trigger = w.find('.ss-control');
    expect(trigger.exists()).toBe(true);
    expect(trigger.attributes('role')).toBe('combobox');

    const wrapper = w.find('.ss-wrapper');
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.attributes('role')).toBeUndefined();
  });

  it('non-searchable: .ss-control still carries role=combobox, wrapper does not', () => {
    const w = mountCombobox({ searchable: false });

    expect(w.find('.ss-control').attributes('role')).toBe('combobox');
    expect(w.find('.ss-wrapper').attributes('role')).toBeUndefined();
  });

  it('no duplicate role=combobox in the template', () => {
    const w = mountCombobox({ searchable: true });

    const triggers = w.findAll('[role="combobox"]');
    expect(triggers.length).toBe(1);
    expect(triggers[0].classes()).toContain('ss-control');
  });
});
