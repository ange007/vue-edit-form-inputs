/**
 * Every focusable control of a field is described by the field's error text and its help text: the control
 * carries `aria-describedby` naming `<field id>-error` (while an error shows) and `<field id>-help` (while the
 * field has a description), and both elements exist exactly once. A choice group may carry it on the element
 * with role="radiogroup" / "group" instead of on each control (WAI-ARIA practice). Checked for every input type
 * on the four adapters: before, the attribute reached only the native text / number and the checkbox group.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import { INPUT_TYPES } from '../../../../src/components/inputs';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', text: 'Beta' }
];
const WITH_ITEMS = ['select', 'radio', 'checkbox-group', 'button-toggle-group', 'combobox'];
const ADAPTERS = ['native', 'bootstrap3', 'tailwind', 'vuetify3'];

// A hidden field has no control to focus; there is nothing to describe.
const NOT_FOCUSABLE = ['hidden'];
// The field is a set of controls (a choice group, the stops of a gradient, the sliders of a color picker, the tag list): the group element carries the description, else every control does.
const GROUPED = ['radio', 'checkbox-group', 'button-toggle-group', 'gradient', 'color', 'tags'];
// The field is several equal inputs (two dates, latitude / longitude / address): each one is described.
const MULTI_CONTROL = ['date-range', 'map'];

const TYPES = Object.keys(INPUT_TYPES).filter(type => !NOT_FOCUSABLE.includes(type));

const CONTROL =
  '[role="slider"], input:not([type="hidden"]):not([aria-hidden="true"]):not([tabindex="-1"]), select:not([hidden]), textarea, [role="combobox"], [role="spinbutton"]';

const mountOn = async (adapter: string, field: any) => {
  const wrapper: any = await mountForm(
    [field],
    { modelValue: {}, uiAdapter: adapter },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  // adapter components load lazily
  for (let i = 0; i < 8; i++) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  return wrapper;
};

const validate = async (wrapper: any) => {
  await wrapper.vm.validate();

  for (let i = 0; i < 4; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(resolve => setTimeout(resolve, 30));
  }
};

/** The elements that must carry aria-describedby for this field. */
const controlsOf = (type: string, box: HTMLElement, fieldId: string): HTMLElement[] => {
  if (GROUPED.includes(type)) {
    const group = box.querySelector<HTMLElement>('[role="radiogroup"], [role="group"]');

    return group ? [group] : Array.from(box.querySelectorAll<HTMLElement>('input, button'));
  }

  if (MULTI_CONTROL.includes(type)) {
    return Array.from(box.querySelectorAll<HTMLElement>('input:not([type="hidden"])'));
  }

  const byId = box.querySelector<HTMLElement>(`[id="${fieldId}"]`);

  // a control a keyboard user can reach (Vuetify's slider keeps a tabindex=-1 input next to its focusable thumb)
  if (
    byId &&
    byId.matches('input, select, textarea, button, output, [role="combobox"], [role="spinbutton"], [role="slider"]') &&
    byId.getAttribute('tabindex') !== '-1'
  ) {
    return [byId];
  }

  const first = box.querySelector<HTMLElement>(CONTROL) || box.querySelector<HTMLElement>('button');

  return first ? [first] : [];
};

describe.each(ADAPTERS)('aria-describedby on the control (%s)', adapter => {
  it.each(TYPES)(
    '%s',
    async type => {
      const wrapper = await mountOn(adapter, {
        type,
        key: 'f',
        label: 'F',
        description: 'Some help',
        rules: 'required',
        ...(WITH_ITEMS.includes(type) ? { items } : {})
      });

      await validate(wrapper);

      const box = wrapper.element.querySelector('.form-input-wrapper') as HTMLElement;
      const errorEl = box.querySelector<HTMLElement>('.efi-feedback[id]');

      expect(errorEl, 'the shell shows the error').not.toBeNull();

      const errorId = errorEl!.id;
      const fieldId = errorId.replace(/-error$/, '');
      const helpId = fieldId + '-help';
      const help = box.querySelector<HTMLElement>('.efi-description');

      expect(help?.id).toBe(helpId);

      const controls = controlsOf(type, box, fieldId);

      expect(controls.length, 'a focusable control exists').toBeGreaterThan(0);

      for (const control of controls) {
        const tokens = (control.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
        const label = `<${control.tagName.toLowerCase()} role=${control.getAttribute('role')} type=${control.getAttribute('type')}>`;

        expect(tokens, label).toContain(errorId);
        expect(tokens, label).toContain(helpId);
      }

      // each id names one element; the visually hidden / nested copies of the message add none
      for (const id of [errorId, helpId]) {
        expect(document.querySelectorAll(`[id="${id}"]`).length, id).toBe(1);
      }

      const ids = Array.from(wrapper.element.querySelectorAll('[id]')).map((el: any) => el.id);

      expect(
        ids.filter((id: string, i: number) => ids.indexOf(id) !== i),
        'duplicate ids in the field'
      ).toEqual([]);
    },
    60000
  );
});

describe('aria-describedby follows what the field shows', () => {
  it.each(ADAPTERS)(
    '%s: the help id alone, then error + help; a field without a description lists the error only',
    async adapter => {
      const wrapper = await mountOn(adapter, {
        type: 'text',
        key: 'f',
        label: 'F',
        description: 'Some help',
        rules: 'required'
      });
      const helpId = wrapper.element.querySelector('.efi-description').id;

      expect(wrapper.element.querySelector('input').getAttribute('aria-describedby')).toBe(helpId);

      await validate(wrapper);
      expect(wrapper.element.querySelector('input').getAttribute('aria-describedby')).toBe(
        `${helpId.replace(/-help$/, '-error')} ${helpId}`
      );

      const bare = await mountOn(adapter, { type: 'text', key: 'g', label: 'G', rules: 'required' });

      expect(bare.element.querySelector('input').hasAttribute('aria-describedby')).toBe(false);
      await validate(bare);

      const errorId = bare.element.querySelector('.efi-feedback').id;

      expect(bare.element.querySelector('input').getAttribute('aria-describedby')).toBe(errorId);
    },
    60000
  );
});
