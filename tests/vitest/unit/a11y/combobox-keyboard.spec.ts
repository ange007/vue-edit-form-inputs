/**
 * efi-a11y-combobox-label-and-focus stage 3: keyboard open/close for the combobox trigger.
 *
 * Enter, Space and ArrowDown on the focused trigger (or filter input) open the listbox;
 * Escape closes it and returns focus to the `.ss-control` trigger.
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
  // attachTo: real document.activeElement only works for elements in the document
  wrapper = mount(ComboboxInput, {
    props: { id: 'input_worker_id_0', items: options, ...props },
    attachTo: document.body
  });
  return wrapper;
}

function isExpanded(w: VueWrapper<any>) {
  return w.find('.ss-control').attributes('aria-expanded') === 'true';
}

async function focusTrigger(w: VueWrapper<any>) {
  (w.find('.ss-control').element as HTMLElement).focus();
  await w.vm.$nextTick();
}

async function focusFilter(w: VueWrapper<any>) {
  (w.find('input.ss-filter').element as HTMLElement).focus();
  await w.vm.$nextTick();
}

describe('ComboboxInput — keyboard open on the trigger', () => {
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

  it('Space on the focused filter input does NOT open the list (text entry)', async () => {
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

  it('Escape when already closed does not throw or move focus unexpectedly', async () => {
    const w = mountCombobox({ searchable: false });
    await focusTrigger(w);
    expect(isExpanded(w)).toBe(false);

    await w.find('.ss-control').trigger('keydown', { key: 'Escape' });
    await w.vm.$nextTick();

    expect(isExpanded(w)).toBe(false);
    expect(document.activeElement).toBe(w.find('.ss-control').element);
  });
});
