/**
 * Choice options are written as { value, text } or { value, label }; every choice input and every
 * adapter shows the same visible text (`optionText`: text -> label -> value).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';

import RadioInput from '../../../../src/components/inputs/radio/index.vue';
import CheckboxGroupInput from '../../../../src/components/inputs/checkbox-group/index.vue';
import { optionText, optionValue } from '../../../../src/utils/options';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/vuetify3';

beforeAll(warmVuetify, 120000);

const labelOnly = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' }
];
const textOnly = [
  { value: 'a', text: 'Alpha' },
  { value: 'b', text: 'Beta' }
];
const valueOnly = [{ value: 'a' }, { value: 'b' }];

// The adapter components are async (dynamic import); Vuetify takes a while to load the first time.
const settle = async (wrapper: any) => {
  for (let i = 0; i < 200 && (!wrapper.find('input').exists() || wrapper.text() === ''); i++) {
    await flushPromises();
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  await flushPromises();
};

const mountChoice = async (component: any, adapter: string, items: any[]) => {
  const wrapper = mount(component, {
    props: { adapter, modelValue: component === RadioInput ? null : [], items },
    global: { plugins: adapter === 'vuetify3' ? [makeVuetify()] : [] },
    attachTo: document.body
  });

  await settle(wrapper);

  return wrapper;
};

describe('optionText / optionValue', () => {
  it('prefers text, then label, then the value', () => {
    expect(optionText({ value: 1, text: 'T', label: 'L' })).toBe('T');
    expect(optionText({ value: 1, label: 'L' })).toBe('L');
    expect(optionText({ value: 1 })).toBe('1');
    expect(optionText({ value: 1, text: '' })).toBe('');
    expect(optionText('plain')).toBe('plain');
    expect(optionText(7)).toBe('7');
    expect(optionText(null)).toBe('');
  });

  it('optionValue takes the value of an object option, or the option itself when it is a scalar', () => {
    expect(optionValue({ value: 'a', label: 'A' })).toBe('a');
    expect(optionValue({ label: 'A' })).toBe(null);
    expect(optionValue('plain')).toBe('plain');
  });
});

describe.each([
  ['radio', RadioInput],
  ['checkbox-group', CheckboxGroupInput]
])('%s shows the option text on every adapter', (_name, component) => {
  describe.each(['native', 'tailwind', 'vuetify3'])('adapter %s', adapter => {
    it('options with label only show the label', async () => {
      const wrapper = await mountChoice(component, adapter, labelOnly);

      expect(wrapper.text()).toContain('Alpha');
      expect(wrapper.text()).toContain('Beta');
      wrapper.unmount();
    });

    it('options with text only keep working', async () => {
      const wrapper = await mountChoice(component, adapter, textOnly);

      expect(wrapper.text()).toContain('Alpha');
      expect(wrapper.text()).toContain('Beta');
      wrapper.unmount();
    });

    it('options with neither show their value', async () => {
      const wrapper = await mountChoice(component, adapter, valueOnly);

      expect(wrapper.text()).toContain('a');
      expect(wrapper.text()).toContain('b');
      wrapper.unmount();
    });
  });
});
