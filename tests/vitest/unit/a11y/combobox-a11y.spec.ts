// @vitest-environment jsdom
/**
 * efi-a11y-combobox-label-and-focus — stage 10 (integration).
 *
 * Stages 6–9 verified the combobox trigger in isolation (role, tabindex,
 * aria-labelledby, listbox aria-hidden). This spec pins the WHOLE chain
 * end-to-end through <edit-form-inputs>: a schema-driven clearable select
 * must render the custom combobox whose trigger
 *   - carries the exact id the form <label for> points at, so the label
 *     association resolves to a real element (a live bug in a host app's
 *     Add screen: for="input_worker_id_0" resolved to nothing),
 *   - is the single tab stop (tabindex=0, non-searchable),
 *   - toggles aria-expanded when the list opens/closes,
 *   - returns focus to the trigger on Escape,
 *   - hides the listbox from the accessibility tree while closed.
 *
 * The real SelectInput + ComboboxInput chain is exercised (no field stubs),
 * so the id/labelId/ariaLabelledby forwarding between the two components
 * is under test too. Only the label-for → trigger-id association and the
 * keyboard/ARIA state are asserted here; the per-attribute details are
 * covered by the stage 2/3/4 specs.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// A clearable (non-searchable) select is the exact case from the evidence:
// it renders the custom combobox and, before the fix, had no focusable
// element and a label `for` that resolved to nothing.
const workerSchema = [
  {
    type: 'select',
    key: 'worker_id',
    label: 'Worker',
    clearable: true,
    items: [
      { value: 'a', text: 'Apple' },
      { value: 'b', text: 'Banana' }
    ]
  }
];

// Pre-select a value so the clearable control shows a value + the clear
// control; the trigger is still the label target and tabbable element.
const mountForm = (data: Record<string, any> = { worker_id: 'a' }) =>
  mount(EditFormInputs as any, {
    props: {
      schema: workerSchema,
      modelValue: data,
      options: { isFlatten: true }
    },
    attachTo: document.body
  });

const tick = (w: any) =>
  Promise.resolve()
    .then(() => w.vm.$nextTick())
    .then(() => new Promise(r => setTimeout(r, 10)));

// The deterministic id EditFormInputs assigns to the field at index 0
// (getInputKey(input, 0, true) === 'input_' + key + '_0').
const FIELD_ID = 'input_worker_id_0';

describe('EditFormInputs — clearable select combobox a11y (stage 10, integration)', () => {
  it('label `for` resolves to the combobox trigger id (the association target exists)', async () => {
    const w = mountForm();
    await tick(w);

    const label = w.find('label[for]');
    expect(label.exists()).toBe(true);
    expect(label.attributes('for')).toMatch(new RegExp('^' + FIELD_ID + '__'));

    // The id the label points at must resolve to a REAL element in the DOM —
    // the core of the reported bug. It is the combobox trigger.
    const trigger = w.find(`[id^="${FIELD_ID}"]`);
    expect(trigger.exists()).toBe(true);
    expect(trigger.attributes('role')).toBe('combobox');
    // And it is the .ss-control trigger element, not some other node.
    expect(trigger.classes()).toContain('ss-control');

    w.unmount();
  });

  it('trigger is the single tab stop for a non-searchable clearable select (tabindex=0)', async () => {
    const w = mountForm();
    await tick(w);

    const trigger = w.find('.ss-control');
    expect(trigger.exists()).toBe(true);
    expect(trigger.attributes('tabindex')).toBe('0');

    // A clearable select with a value shows a clear control, but the trigger
    // is still the label target and the tabbable element (the clear control
    // is a button, not a duplicate combobox tab stop).
    expect(w.find('label[for]').attributes('for')).toBe(trigger.attributes('id'));
    expect(w.find('.ss-clear').exists()).toBe(true);

    w.unmount();
  });

  it('aria-expanded toggles from false to true when the list opens and back when it closes', async () => {
    const w = mountForm();
    await tick(w);

    const trigger = w.find('.ss-control');
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(w.find('ul[role="listbox"]').attributes('aria-hidden')).toBe('true');

    // Open through the trigger (mousedown on the control opens the dropdown).
    await trigger.trigger('mousedown');
    await tick(w);

    expect(trigger.attributes('aria-expanded')).toBe('true');
    expect(w.find('ul[role="listbox"]').attributes('aria-hidden')).toBe('false');

    // Close again (Escape) and the expanded state must return to false.
    await trigger.trigger('keydown', { key: 'Escape' });
    await tick(w);

    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(w.find('ul[role="listbox"]').attributes('aria-hidden')).toBe('true');

    w.unmount();
  });

  it('Escape closes the dropdown and returns focus to the trigger', async () => {
    const w = mountForm();
    await tick(w);

    const trigger = w.find('.ss-control');
    const triggerEl = trigger.element as HTMLElement;

    // Open via the trigger, which focuses the control div (non-searchable).
    await trigger.trigger('mousedown');
    await tick(w);
    expect(trigger.attributes('aria-expanded')).toBe('true');

    await trigger.trigger('keydown', { key: 'Escape' });
    await tick(w);

    // Dropdown closed and the trigger is where focus lands.
    expect(trigger.attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(triggerEl);

    w.unmount();
  });

  it('listbox is hidden from the accessibility tree while closed', async () => {
    const w = mountForm();
    await tick(w);

    const listbox = w.find('ul[role="listbox"]');
    expect(listbox.exists()).toBe(true);
    expect(listbox.attributes('aria-hidden')).toBe('true');

    w.unmount();
  });
});
