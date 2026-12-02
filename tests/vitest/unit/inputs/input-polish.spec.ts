/**
 * Regressions of the input-fields polish: Vuetify controls that did not reflect the model (checkbox-group),
 * tags chips that printed the item object, the styled password reveal / file picker, localized labels.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { mount } from '@vue/test-utils';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import { mountInput } from '../../helpers/mountInput';
import TextInput from '../../../../src/components/inputs/text/index.vue';
import FileInput from '../../../../src/components/inputs/file/index.vue';
import DateRangeInput from '../../../../src/components/inputs/date-range/index.vue';
import DateInput from '../../../../src/components/inputs/date/index.vue';
import ButtonInput from '../../../../src/components/inputs/button/index.vue';
import '../../../../src/entries/adapters/vuetify3';

beforeAll(warmVuetify, 120000);

async function mountVuetify(fields: any[], modelValue: Record<string, any>) {
  const wrapper: any = await mountForm(fields, { modelValue, uiAdapter: 'vuetify3' }, undefined, {
    plugins: [makeVuetify()]
  });

  for (let i = 0; i < 200 && !wrapper.find('.v-input').exists(); i++) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }

  return wrapper;
}

describe('vuetify3: the controls reflect the model', () => {
  it('checkbox-group checks the options in the model', async () => {
    const items = [
      { value: 'a', text: 'Alpha' },
      { value: 'b', text: 'Beta' },
      { value: 'c', text: 'Gamma' }
    ];
    const wrapper = await mountVuetify([{ type: 'checkbox-group', key: 'g', label: 'G', items }], { g: ['a', 'c'] });
    const checked = wrapper.findAll('input[type="checkbox"]').map((i: any) => (i.element as HTMLInputElement).checked);

    expect(checked).toEqual([true, false, true]);
    wrapper.unmount();
  });

  it('switch is on when the model is true', async () => {
    const wrapper = await mountVuetify([{ type: 'switch', key: 's', label: 'S' }], { s: true });

    expect((wrapper.find('input[type="checkbox"]').element as HTMLInputElement).checked).toBe(true);
    wrapper.unmount();
  });

  it('tags chips show the tag, not the item object', async () => {
    const wrapper = await mountVuetify([{ type: 'tags', key: 't', label: 'T' }], { t: ['vue', 'forms'] });
    const chips = wrapper.findAll('.v-chip').map((c: any) => c.text());

    expect(chips).toEqual(['vue', 'forms']);
    wrapper.unmount();
  });

  it('date and time show the value', async () => {
    const wrapper = await mountVuetify(
      [
        { type: 'date', key: 'd', label: 'D' },
        { type: 'time', key: 't', label: 'T' }
      ],
      { d: '2026-05-04', t: '13:45' }
    );

    expect((wrapper.find('input[type="date"]').element as HTMLInputElement).value).toBe('2026-05-04');
    expect((wrapper.find('input[type="time"]').element as HTMLInputElement).value).toBe('13:45');
    wrapper.unmount();
  });

  it('color is a compact swatch + hex field, not an inline picker', async () => {
    const wrapper = await mountVuetify([{ type: 'color', key: 'c', label: 'C' }], { c: '#7c3aed' });

    expect(wrapper.find('.v-color-picker').exists()).toBe(false);
    expect(wrapper.find('.efi-color-v__swatch').exists()).toBe(true);
    expect((wrapper.find('.efi-color-v input').element as HTMLInputElement).value).toBe('#7c3aed');
    wrapper.unmount();
  });
});

describe('password reveal', () => {
  it('is a shell icon button with a localized accessible name, joined to the input', async () => {
    const w = mountInput(TextInput, { type: 'password', modelValue: '' });
    const button = w.find('button');

    expect(button.classes()).toEqual(expect.arrayContaining(['efi-btn', 'efi-btn--outline-secondary']));
    expect(button.find('svg.efi-reveal-icon').exists()).toBe(true);
    expect(button.text()).toBe('');
    expect(button.attributes('aria-label')).toBe('Show password');
    expect(button.attributes('title')).toBe('Show password');
    expect(button.attributes('aria-controls')).toBe(w.find('input').attributes('id'));

    const shownPath = button.find('path').attributes('d');

    await button.trigger('click');
    expect(button.attributes('aria-label')).toBe('Hide password');
    expect(button.find('path').attributes('d')).not.toBe(shownPath);
    w.unmount();
  });
});

describe('file picker', () => {
  it('upload mode: a styled label with the localized text, the real input kept (visually hidden)', () => {
    const w = mountInput(FileInput, { mode: 'upload', modelValue: '' });
    const input = w.find('input[type="file"]');
    const label = w.find('label');

    expect(input.classes()).toContain('efi-sr-only');
    expect(label.attributes('for')).toBe(input.attributes('id'));
    expect(label.classes()).toContain('efi-btn');
    expect(label.text()).toBe('Choose file');
    expect(w.text()).toContain('No file chosen');
    w.unmount();
  });

  it('shows the name of the file in the model', () => {
    const w = mountInput(FileInput, { mode: 'upload', modelValue: '/uploads/a/report.pdf?x=1' });

    expect(w.text()).toContain('report.pdf');
    w.unmount();
  });
});

describe('native fallbacks carry the shell control class', () => {
  it('date / date-range inputs', () => {
    expect(mountInput(DateInput, { modelValue: '' }).find('input').classes()).toContain('efi-control');

    const range = mountInput(DateRangeInput, { modelValue: null, label: 'Stay' });
    const inputs = range.findAll('input');

    inputs.forEach(i => expect(i.classes()).toContain('efi-control'));
    expect(inputs[0].attributes('aria-label')).toBe('Stay — Start date');
    expect(inputs[1].attributes('aria-label')).toBe('Stay — End date');
  });
});

describe('button field', () => {
  it('uses the shell button classes and the localized loading text', () => {
    const w = mount(ButtonInput as any, { props: { adapter: 'native', loading: true, label: 'Go' } });
    const button = w.find('button');

    expect(button.classes()).toEqual(expect.arrayContaining(['efi-btn', 'efi-btn--primary']));
    expect(button.classes()).not.toContain('btn');
    expect(button.text()).toBe('Loading...');
  });
});
