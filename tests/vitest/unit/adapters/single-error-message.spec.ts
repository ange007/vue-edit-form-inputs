/**
 * A field's error is shown once. The form shell owns the visible message (`.efi-feedback`); the
 * framework controls only carry the error state (red border / Vuetify error state, aria-invalid).
 * Vuetify (`error-messages`) and Tailwind (`text-red-600` paragraph) used to render a second copy.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', text: 'Beta' }
];

const FIELDS: Array<[string, any]> = [
  ['text', { type: 'text', key: 'name', label: 'Name', rules: 'required' }],
  ['select', { type: 'select', key: 'pick', label: 'Pick', items, rules: 'required' }],
  ['textarea', { type: 'textarea', key: 'note', label: 'Note', rules: 'required' }],
  ['number', { type: 'number', key: 'qty', label: 'Qty', rules: 'required' }],
  ['checkbox', { type: 'checkbox', key: 'agree', label: 'Agree', rules: 'required' }],
  ['radio', { type: 'radio', key: 'size', label: 'Size', items, rules: 'required' }],
  ['checkbox-group', { type: 'checkbox-group', key: 'tags', label: 'Tags', items, rules: 'required' }],
  ['date', { type: 'date', key: 'when', label: 'When', rules: 'required' }],
  ['time', { type: 'time', key: 'at', label: 'At', rules: 'required' }]
];

const HIDDEN = '.efi-sr-only, .efi-visually-hidden, .sr-only, .visually-hidden';

/** Elements that carry `message` as their own text and are not visually hidden: the visible copies. */
const visibleCopies = (root: HTMLElement, message: string): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>('*')).filter(
    el => el.children.length === 0 && (el.textContent || '').trim() === message && !el.closest(HIDDEN)
  );

const run = async (adapter: string, field: any) => {
  const wrapper: any = await mountForm(
    [field],
    {
      modelValue: {},
      uiAdapter: adapter
    },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  // The adapter components are async (dynamic import).
  for (let i = 0; i < 200 && !wrapper.find(`[id="${field.key}"], .v-input, input, select, textarea`).exists(); i++) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }

  const result = await wrapper.vm.validate();

  for (let i = 0; i < 5; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  return { wrapper, result, root: wrapper.element as HTMLElement };
};

describe.each(['vuetify3', 'tailwind'])('%s adapter: one visible error per field', adapter => {
  it.each(FIELDS)('%s', async (_name, field) => {
    const { wrapper, result, root } = await run(adapter, field);

    expect(result.valid).toBe(false);

    const feedback = root.querySelectorAll('.efi-feedback');

    expect(feedback).toHaveLength(1);

    const message = (feedback[0].textContent || '').trim();

    expect(message).not.toBe('');
    expect(visibleCopies(root, message)).toHaveLength(1);
    expect(visibleCopies(root, message)[0].classList.contains('efi-feedback')).toBe(true);
    wrapper.unmount();
  });
});

describe('the control keeps its error state', () => {
  it('tailwind text: red border and aria-invalid', async () => {
    const { root, wrapper } = await run('tailwind', FIELDS[0][1]);
    const input = root.querySelector('input') as HTMLInputElement;

    expect([...input.classList].some(c => c.startsWith('border-[color:var(--efi-color-danger'))).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    wrapper.unmount();
  });

  it('tailwind select: red border and aria-invalid', async () => {
    const { root, wrapper } = await run('tailwind', FIELDS[1][1]);
    const select = root.querySelector('select') as HTMLSelectElement;

    expect([...select.classList].some(c => c.startsWith('border-[color:var(--efi-color-danger'))).toBe(true);
    expect(select.getAttribute('aria-invalid')).toBe('true');
    wrapper.unmount();
  });

  it('vuetify text: the control is in the Vuetify error state', async () => {
    const { root, wrapper } = await run('vuetify3', FIELDS[0][1]);

    expect(root.querySelector('.v-input.v-input--error')).not.toBeNull();
    wrapper.unmount();
  });

  it('vuetify select: the select is in the Vuetify error state', async () => {
    const { root, wrapper } = await run('vuetify3', FIELDS[1][1]);

    expect(root.querySelector('.v-select.v-input--error')).not.toBeNull();
    wrapper.unmount();
  });

  it('a valid field shows no error and no error state', async () => {
    const wrapper: any = await mountForm([FIELDS[0][1]], { modelValue: { name: 'x' }, uiAdapter: 'tailwind' });
    const result = await wrapper.vm.validate();

    expect(result.valid).toBe(true);
    expect(wrapper.element.querySelector('.efi-feedback')).toBeNull();
    expect(wrapper.element.querySelector('input')!.getAttribute('aria-invalid')).toBeNull();
  });
});
