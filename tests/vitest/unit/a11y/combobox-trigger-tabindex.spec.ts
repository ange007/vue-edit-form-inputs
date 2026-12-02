/**
 * efi-a11y-combobox-label-and-focus stage 2: the combobox trigger gets a computed
 * tabindex — 0 when not searchable (single tab stop on the trigger), -1 when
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
    props: { id: 'input_worker_id_0', items: options, ...props }
  });
}

describe('ComboboxInput — computed tabindex on the trigger', () => {
  it('non-searchable: .ss-control tabindex=0 (single tab stop)', () => {
    const w = mountCombobox({ searchable: false });
    expect(w.find('.ss-control').attributes('tabindex')).toBe('0');
  });

  it('clearable non-searchable: .ss-control tabindex=0 (single tab stop)', () => {
    const w = mountCombobox({ searchable: false, clearable: true });
    expect(w.find('.ss-control').attributes('tabindex')).toBe('0');
  });

  it('searchable: .ss-control tabindex=-1 (filter input is the tab stop)', () => {
    const w = mountCombobox({ searchable: true });
    expect(w.find('.ss-control').attributes('tabindex')).toBe('-1');
  });

  it('searchable by default: .ss-control tabindex=-1', () => {
    const w = mountCombobox();
    expect(w.find('.ss-control').attributes('tabindex')).toBe('-1');
  });
});
