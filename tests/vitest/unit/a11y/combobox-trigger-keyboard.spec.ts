/**
 * efi-a11y-combobox-label-and-focus stage 4: keyboard open/close on the trigger.
 *
 * Enter, Space and ArrowDown open the list when effective focus is the trigger
 * (.ss-control) or the filter input; Escape closes the list and returns focus
 * to the trigger. Focus on a child control (.ss-chip-remove / .ss-clear) is NOT
 * trigger focus — keys there belong to that control, so Space there must not
 * open the list. Space in the filter input is text entry, not an open key.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mount, VueWrapper } from '@vue/test-utils';
import ComboboxInput from '../../../../src/components/inputs/select-search/index.vue';

const options = [
  { value: 'a', text: 'Apple' },
  { value: 'b', text: 'Banana' }
];

let wrapper: VueWrapper<any> | null = null;

afterEach(() => {
  wrapper?.unmount();
  wrapper = null;
});

function mountCombobox(props: Record<string, any> = {}) {
  // attachTo: real focus (document.activeElement) only works for elements in the document
  wrapper = mount(ComboboxInput, {
    props: { id: 'input_worker_id_0', items: options, ...props },
    attachTo: document.body
  });
  return wrapper;
}

function isExpanded(w: any) {
  return w.find('.ss-control').attributes('aria-expanded') === 'true';
}

async function focusTrigger(w: any) {
  w.find('.ss-control').element.focus();
  await w.vm.$nextTick();
}

async function focusFilter(w: any) {
  w.find('input.ss-filter').element.focus();
  await w.vm.$nextTick();
}

describe('ComboboxInput — keyboard open on the trigger (searchable)', () => {
  it('Enter on the focused trigger opens the list', async () => {
    const w = mountCombobox();
    await focusTrigger(w);
    await w.find('.ss-control').trigger('keydown', { key: 'Enter' });
    expect(isExpanded(w)).toBe(true);
  });

  it('Space on the focused trigger opens the list', async () => {
    const w = mountCombobox();
    await focusTrigger(w);
    await w.find('.ss-control').trigger('keydown', { key: ' ' });
    expect(isExpanded(w)).toBe(true);
  });

  it('ArrowDown on the focused trigger opens the list', async () => {
    const w = mountCombobox();
    await focusTrigger(w);
    await w.find('.ss-control').trigger('keydown', { key: 'ArrowDown' });
    expect(isExpanded(w)).toBe(true);
  });

  it('Enter on the focused filter input opens the list', async () => {
    const w = mountCombobox();
    await focusFilter(w);
    await w.find('input.ss-filter').trigger('keydown', { key: 'Enter' });
    expect(isExpanded(w)).toBe(true);
  });

  it('ArrowDown on the focused filter input opens the list', async () => {
    const w = mountCombobox();
    await focusFilter(w);
    await w.find('input.ss-filter').trigger('keydown', { key: 'ArrowDown' });
    expect(isExpanded(w)).toBe(true);
  });

  it('Space on the focused filter input does NOT open the list (it is text entry)', async () => {
    const w = mountCombobox();
    await focusFilter(w);
    await w.find('input.ss-filter').trigger('keydown', { key: ' ' });
    expect(isExpanded(w)).toBe(false);
  });
});

describe('ComboboxInput — keyboard open on the trigger (non-searchable)', () => {
  it.each(['Enter', ' ', 'ArrowDown'])('%s on the focused trigger opens the list', async key => {
    const w = mountCombobox({ searchable: false });
    await focusTrigger(w);
    await w.find('.ss-control').trigger('keydown', { key });
    expect(isExpanded(w)).toBe(true);
  });
});

describe('ComboboxInput — Escape closes and refocuses the trigger', () => {
  it('searchable: Escape from the filter input closes the list and focus returns to the trigger', async () => {
    const w = mountCombobox();
    await w.find('.ss-control').trigger('mousedown');
    await w.vm.$nextTick();
    expect(isExpanded(w)).toBe(true);

    await w.find('input.ss-filter').trigger('keydown', { key: 'Escape' });
    await w.vm.$nextTick();

    expect(isExpanded(w)).toBe(false);
    expect(document.activeElement).toBe(w.find('.ss-control').element);
  });

  it('non-searchable: Escape from the trigger closes the list and focus returns to the trigger', async () => {
    const w = mountCombobox({ searchable: false });
    await focusTrigger(w);
    await w.find('.ss-control').trigger('keydown', { key: 'ArrowDown' });
    expect(isExpanded(w)).toBe(true);

    await w.find('.ss-control').trigger('keydown', { key: 'Escape' });
    await w.vm.$nextTick();

    expect(isExpanded(w)).toBe(false);
    expect(document.activeElement).toBe(w.find('.ss-control').element);
  });
});

describe('ComboboxInput — child controls are not the trigger for keyboard', () => {
  it('Space on a focused chip remove button does not open the list', async () => {
    const w = mountCombobox({ searchable: false, multiple: true, modelValue: ['a'] });
    w.find('.ss-chip-remove').element.dispatchEvent(new Event('focus'));
    await w.vm.$nextTick();

    await w.find('.ss-chip-remove').trigger('keydown', { key: ' ' });
    await w.vm.$nextTick();

    expect(isExpanded(w)).toBe(false);
  });

  it('Space on a focused clear button does not open the list', async () => {
    const w = mountCombobox({ searchable: false, clearable: true, modelValue: 'a' });
    w.find('.ss-clear').element.dispatchEvent(new Event('focus'));
    await w.vm.$nextTick();

    await w.find('.ss-clear').trigger('keydown', { key: ' ' });
    await w.vm.$nextTick();

    expect(isExpanded(w)).toBe(false);
  });
});

describe('ComboboxInput — closed listbox stays in the DOM with aria-hidden', () => {
  it('after Escape, the listbox <ul> is back in the DOM with aria-hidden="true"', async () => {
    const w = mountCombobox({ searchable: false });
    await focusTrigger(w);
    await w.find('.ss-control').trigger('keydown', { key: 'ArrowDown' });

    // Stage 9: the attribute is always present — open means aria-hidden="false", never absent.
    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.attributes('aria-hidden')).toBe('false');

    await w.find('.ss-control').trigger('keydown', { key: 'Escape' });
    await w.vm.$nextTick();

    const closed = w.find('ul[role="listbox"]');
    expect(closed.exists()).toBe(true);
    expect(closed.attributes('aria-hidden')).toBe('true');
  });
});
