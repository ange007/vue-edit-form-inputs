/**
 * EFI's `rules` is its own validation rule string ('required|min:3'); Vuetify's `rules` prop is an array of
 * functions. The string must never reach a Vuetify component (Vue warns "Invalid prop: ... `rules`").
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/vuetify3';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', text: 'Beta' }
];

const FIELDS = [
  { type: 'text', key: 'name', label: 'Name', rules: 'required|min:3' },
  { type: 'textarea', key: 'note', label: 'Note', rules: 'required' },
  { type: 'number', key: 'qty', label: 'Qty', rules: 'required|min:1' },
  { type: 'select', key: 'pick', label: 'Pick', items, rules: 'required' },
  { type: 'radio', key: 'size', label: 'Size', items, rules: 'required' },
  { type: 'checkbox-group', key: 'tags', label: 'Tags', items, rules: 'required' },
  { type: 'checkbox', key: 'agree', label: 'Agree', rules: 'required' },
  { type: 'switch', key: 'on', label: 'On', rules: 'required' },
  { type: 'date', key: 'when', label: 'When', rules: 'required' }
];

describe('vuetify3: a string `rules` never reaches a Vuetify component', () => {
  it.each(FIELDS)('$type', async field => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const wrapper: any = await mountForm([field], { modelValue: {}, uiAdapter: 'vuetify3' }, undefined, {
      plugins: [makeVuetify()]
    });

    for (let i = 0; i < 200 && !wrapper.find('input, textarea, .v-input').exists(); i++) {
      await new Promise(resolve => setTimeout(resolve, 20));
    }

    await wrapper.vm.validate();
    await new Promise(resolve => setTimeout(resolve, 50));

    const rulesWarnings = warn.mock.calls
      .map(c => c.map(String).join(' '))
      .filter(m => /Invalid prop/.test(m) && /rules/.test(m));

    warn.mockRestore();
    expect(rulesWarnings).toEqual([]);
    wrapper.unmount();
  });

  it('a field with string rules still validates with them', async () => {
    const wrapper: any = await mountForm([FIELDS[0]], { modelValue: {}, uiAdapter: 'vuetify3' }, undefined, {
      plugins: [makeVuetify()]
    });
    const result = await wrapper.vm.validate();

    expect(result.valid).toBe(false);
    wrapper.unmount();
  });
});
