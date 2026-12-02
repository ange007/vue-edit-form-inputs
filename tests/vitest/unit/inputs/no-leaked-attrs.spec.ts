/**
 * Internal props (`input`, `request-params`, `ui-adapter`, `fieldkey`, `currentlanguage`, `deep-level`)
 * must not fall through to the DOM as HTML attributes on any input type of the registry.
 */
import { describe, it, expect } from 'vitest';
import { mountForm } from '../../helpers/mountForm';
import { INPUT_TYPES } from '../../../../src/components/inputs';

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', text: 'Beta' }
];
const FORBIDDEN = ['input', 'request-params', 'ui-adapter', 'fieldkey', 'currentlanguage', 'deep-level'];

const WITH_ITEMS = ['select', 'radio', 'checkbox-group', 'button-toggle-group', 'combobox'];

const schema = Object.keys(INPUT_TYPES).map(type => ({
  type,
  key: `f_${type.replace(/-/g, '_')}`,
  label: type,
  ...(WITH_ITEMS.includes(type) ? { items } : {})
}));

describe('no internal props leak into the DOM (native adapter)', () => {
  it('covers the whole registry', () => {
    expect(schema.length).toBeGreaterThan(30);
  });

  it('no element has an [object Object] attribute or an internal-prop attribute', async () => {
    const wrapper: any = await mountForm(schema, { modelValue: {}, uiAdapter: 'native' });
    const root = wrapper.element as HTMLElement;
    const offenders: string[] = [];

    for (const el of [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))]) {
      for (const attr of Array.from(el.attributes)) {
        if (attr.value.includes('[object Object]') || FORBIDDEN.includes(attr.name)) {
          const wrapperEl = el.closest('[data-input-type]') as HTMLElement | null;
          offenders.push(
            `<${el.tagName.toLowerCase()} ${attr.name}="${attr.value}"> in ${wrapperEl?.dataset.inputType ?? 'form'}`
          );
        }
      }
    }

    expect(offenders).toEqual([]);
    expect(root.querySelectorAll('.form-input-wrapper').length).toBe(schema.length);
    wrapper.unmount();
  });
});

describe('attributes a host legitimately passes still reach the control', () => {
  it('keeps aria-required on a required text input', async () => {
    const wrapper: any = await mountForm([{ type: 'text', key: 'who', label: 'Who', rules: 'required' }], {
      modelValue: {},
      uiAdapter: 'native'
    });
    const input = wrapper.element.querySelector('input') as HTMLInputElement;

    expect(input.getAttribute('aria-required')).toBe('true');
    wrapper.unmount();
  });
});
