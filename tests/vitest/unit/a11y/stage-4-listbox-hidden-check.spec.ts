/**
 * efi-a11y-combobox-label-and-focus stage 9: the listbox <ul> must carry an
 * explicit aria-hidden that tracks the combobox open state. Closed means
 * aria-hidden=true (kept out of the accessibility tree while v-show hides it),
 * open means aria-hidden=false (explicitly visible, never a stale "true").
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

describe('SelectSearch — listbox aria-hidden tracks open state (stage 9)', () => {
  it('closed: the <ul> stays in the DOM with aria-hidden="true"', () => {
    const w = mountCombobox({ searchable: true });

    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.exists()).toBe(true);
    expect(listbox.attributes('aria-hidden')).toBe('true');
  });

  it('closed: aria-hidden updates naturally when the list closes after a selection', async () => {
    const w = mountCombobox({ searchable: false });
    (w.vm as any).open = true;
    await w.vm.$nextTick();
    expect(w.find('ul[role="listbox"]').attributes('aria-hidden')).toBe('false');

    await w.findAll('li.ss-option')[0].trigger('mousedown');
    await w.vm.$nextTick();
    expect(w.find('ul[role="listbox"]').attributes('aria-hidden')).toBe('true');
  });

  it('open: the <ul> carries aria-hidden="false"', async () => {
    const w = mountCombobox({ searchable: true });
    (w.vm as any).open = true;
    await w.vm.$nextTick();

    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.exists()).toBe(true);
    expect(listbox.attributes('aria-hidden')).toBe('false');
  });

  it('open (driven through the control, not data): the <ul> carries aria-hidden="false"', async () => {
    const w = mountCombobox({ searchable: true });
    await w.find('.ss-control').trigger('mousedown');
    await w.vm.$nextTick();

    expect(w.find('ul[role="listbox"]').attributes('aria-hidden')).toBe('false');
  });

  it('open: the <ul> is not display:none, i.e. hidden from no one', async () => {
    const w = mountCombobox({ searchable: false });
    (w.vm as any).open = true;
    await w.vm.$nextTick();

    expect(w.find('ul[role="listbox"]').attributes('style')).not.toContain('display: none');
  });

  it('open: the options keep role=option so the listbox stays usable', async () => {
    const w = mountCombobox({ searchable: true });
    (w.vm as any).open = true;
    await w.vm.$nextTick();

    expect(w.findAll('li[role="option"]').length).toBeGreaterThan(0);
  });
});
