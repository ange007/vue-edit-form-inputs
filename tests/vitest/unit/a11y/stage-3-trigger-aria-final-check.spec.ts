/**
 * efi-a11y-combobox-label-and-focus stage 8: the combobox trigger (.ss-control)
 * gets aria-labelledby when a label id exists, and aria-label as fallback using
 * the `label` prop or `placeholder` when no labelId is provided.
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

describe('SelectSearch — trigger ARIA labeling (stage 8)', () => {
  it('with labelId: .ss-control has aria-labelledby pointing at the label id', () => {
    const w = mountCombobox({ labelId: 'label_worker_id_0' });
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBe('label_worker_id_0');
  });

  it('with labelId: .ss-control does NOT have aria-label (aria-labelledby wins)', () => {
    const w = mountCombobox({ labelId: 'label_worker_id_0', label: 'Worker' });
    expect(w.find('.ss-control').attributes('aria-label')).toBeUndefined();
  });

  it('without labelId but with label prop: .ss-control has aria-label from label', () => {
    const w = mountCombobox({ label: 'Worker' });
    expect(w.find('.ss-control').attributes('aria-label')).toBe('Worker');
  });

  it('without labelId but with placeholder: .ss-control has aria-label from placeholder', () => {
    const w = mountCombobox({ placeholder: 'Select worker…' });
    expect(w.find('.ss-control').attributes('aria-label')).toBe('Select worker…');
  });

  it('without labelId, label, or placeholder: .ss-control has no aria-label', () => {
    const w = mountCombobox();
    expect(w.find('.ss-control').attributes('aria-label')).toBeUndefined();
  });

  it('with ariaLabelledby: .ss-control has aria-labelledby from ariaLabelledby', () => {
    const w = mountCombobox({ ariaLabelledby: 'external_label_id' });
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBe('external_label_id');
  });

  it('ariaLabelledby wins over labelId when both provided', () => {
    const w = mountCombobox({ labelId: 'label_id', ariaLabelledby: 'external_label_id' });
    expect(w.find('.ss-control').attributes('aria-labelledby')).toBe('external_label_id');
  });
});
