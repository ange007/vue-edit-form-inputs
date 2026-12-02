/**
 * The choice fields (radio, checkbox-group, button-toggle-group, select, switch) end up locked under every
 * adapter: disabled when the form or the field is disabled (or the form busy); readonly keeps the value
 * (no edit gets through) and is announced (`aria-readonly`); a required field carries `required` /
 * `aria-required`.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', text: 'Beta' }
];

// button-toggle-group has no adapter variants: it renders the same buttons under every adapter.
const KINDS: Array<{ type: string; control: string; extra?: any; model?: any }> = [
  { type: 'radio', control: 'input[type="radio"]', extra: { items } },
  { type: 'checkbox-group', control: 'input[type="checkbox"]', extra: { items }, model: [] },
  { type: 'button-toggle-group', control: 'button.btn-toggle', extra: { items } },
  { type: 'select', control: 'select:not([hidden]), input[role="combobox"]', extra: { items } },
  { type: 'switch', control: 'input[type="checkbox"], input[role="switch"]', model: false }
];
const ADAPTERS = ['native', 'bootstrap3', 'tailwind', 'vuetify3'];

const mountField = async (adapter: string, kind: (typeof KINDS)[number], field: any = {}, props: any = {}) => {
  const schema = [{ type: kind.type, key: 'f', label: 'F', ...kind.extra, ...field }];
  const wrapper: any = await mountForm(
    schema,
    { modelValue: { f: kind.model }, uiAdapter: adapter, ...props },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  for (let i = 0; i < 200 && wrapper.element.querySelectorAll(kind.control).length === 0; i++) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }

  for (let i = 0; i < 3; i++) {
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  return wrapper;
};

const controls = (wrapper: any, kind: (typeof KINDS)[number]) =>
  Array.from(wrapper.element.querySelectorAll(kind.control)) as HTMLElement[];

const isDisabled = (el: HTMLElement) => (el as any).disabled === true || el.hasAttribute('disabled');

describe.each(ADAPTERS)('%s: locks reach the choice controls', adapter => {
  describe.each(KINDS)('$type', kind => {
    it.each([
      ['the form is disabled', {}, { disabled: true }],
      ['the form is busy', {}, { busy: true }],
      ['the field is disabled', { disabled: true }, {}]
    ])('every control is disabled when %s', async (_name, field, props) => {
      const wrapper = await mountField(adapter, kind, field, props);
      const found = controls(wrapper, kind);

      expect(found.length).toBeGreaterThan(0);
      found.forEach(el => expect(isDisabled(el)).toBe(true));
      wrapper.unmount();
    });

    it('is not disabled when nothing locks it', async () => {
      const wrapper = await mountField(adapter, kind);

      controls(wrapper, kind).forEach(el => expect(isDisabled(el)).toBe(false));
      wrapper.unmount();
    });

    it('a required field carries required / aria-required on its controls', async () => {
      const wrapper = await mountField(adapter, kind, { rules: 'required' });
      const marked = controls(wrapper, kind).some(
        el =>
          (el as any).required === true ||
          el.getAttribute('aria-required') === 'true' ||
          !!el.closest('[aria-required="true"], [role="radiogroup"][aria-required], [role="group"][aria-required]')
      );

      expect(marked).toBe(true);
      wrapper.unmount();
    });

    it('a readonly field is announced and lets no edit through', async () => {
      const wrapper = await mountField(adapter, kind, { readonly: true });
      const root = wrapper.element as HTMLElement;

      expect(root.querySelector('[aria-readonly="true"]')).not.toBeNull();

      const first = controls(wrapper, kind)[0];

      if (kind.type === 'select' && first.tagName === 'SELECT') {
        (first as HTMLSelectElement).value = 'b';
        await first.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        await first.click();
      }

      await new Promise(resolve => setTimeout(resolve, 30));
      expect(wrapper.emitted('update:modelValue')).toBeUndefined();
      wrapper.unmount();
    });
  });
});
