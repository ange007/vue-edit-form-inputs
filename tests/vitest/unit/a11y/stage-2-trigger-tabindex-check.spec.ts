/**
 * efi-a11y-combobox-label-and-focus stage 7: the combobox trigger gets tabindex=0
 * when not searchable (single tab stop on the trigger) and tabindex=-1 when
 * searchable (the filter input is the tab stop).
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

describe('SelectSearch — trigger tabindex (stage 7)', () => {
  it('non-searchable: .ss-control tabindex=0', () => {
    const w = mountCombobox({ searchable: false });
    expect(w.find('.ss-control').attributes('tabindex')).toBe('0');
  });

  it('searchable: .ss-control tabindex=-1', () => {
    const w = mountCombobox({ searchable: true });
    expect(w.find('.ss-control').attributes('tabindex')).toBe('-1');
  });
});
