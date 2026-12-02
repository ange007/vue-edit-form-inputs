/**
 * efi-a11y-combobox-label-and-focus stage 3: the closed listbox <ul> stays in
 * the DOM (v-show) but must be hidden from assistive tech — aria-hidden=true
 * while closed, aria-hidden=false (explicit, never absent) while open
 * (stage 9 contract: the attribute is always present and tracks `open`).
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

describe('ComboboxInput — aria-hidden on the listbox', () => {
  it('closed: the <ul> stays in the DOM with aria-hidden="true"', () => {
    const w = mountCombobox();
    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.exists()).toBe(true);
    expect(listbox.attributes('aria-hidden')).toBe('true');
  });

  it('closed (non-searchable): the <ul> stays in the DOM with aria-hidden="true"', () => {
    const w = mountCombobox({ searchable: false });
    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.exists()).toBe(true);
    expect(listbox.attributes('aria-hidden')).toBe('true');
  });

  it('open: the <ul> carries aria-hidden="false" (attribute stays present)', async () => {
    const w = mountCombobox();
    await w.find('.ss-control').trigger('mousedown');
    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.attributes('aria-hidden')).toBe('false');
  });

  it('closing after selection returns the <ul> to aria-hidden="true"', async () => {
    const w = mountCombobox();
    await w.find('.ss-control').trigger('mousedown');
    await w.findAll('li.ss-option')[0].trigger('mousedown');
    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.attributes('aria-hidden')).toBe('true');
  });

  it('open: the <ul> is no longer display:none (visible to the user)', async () => {
    const w = mountCombobox();
    await w.find('.ss-control').trigger('mousedown');
    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.attributes('style')).not.toContain('display: none');
  });
});
