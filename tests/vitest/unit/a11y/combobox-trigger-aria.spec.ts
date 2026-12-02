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

describe('ComboboxInput — trigger ARIA attributes', () => {
  it('trigger (.ss-control) has role=combobox', () => {
    const w = mountCombobox();
    expect(w.find('.ss-control').attributes('role')).toBe('combobox');
  });

  it('trigger (.ss-control) carries the passed field id', () => {
    const w = mountCombobox();
    expect(w.find('.ss-control').attributes('id')).toBe('input_worker_id_0');
  });

  it('trigger (.ss-control) has correct aria-labelledby', () => {
    const w = mountCombobox({ labelId: 'label_worker_id_0' });
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBe('label_worker_id_0');
  });

  it('trigger (.ss-control) has correct aria-expanded', async () => {
    const w = mountCombobox();
    expect(w.find('.ss-control').attributes('aria-expanded')).toBe('false');
    await w.find('.ss-control').trigger('mousedown');
    expect(w.find('.ss-control').attributes('aria-expanded')).toBe('true');
  });

  it('trigger (.ss-control) has correct tabindex', () => {
    const w = mountCombobox({ searchable: false });
    expect(w.find('.ss-control').attributes('tabindex')).toBe('0');

    const wSearchable = mountCombobox({ searchable: true });
    expect(wSearchable.find('.ss-control').attributes('tabindex')).toBe('-1');
  });

  it('wrapper does not have role=combobox', () => {
    const w = mountCombobox();
    const wrapper = w.find('.ss-wrapper');
    expect(wrapper.attributes('role')).toBeUndefined();
  });
});
