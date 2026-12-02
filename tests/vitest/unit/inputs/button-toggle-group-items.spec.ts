/**
 * button-toggle-group takes its choices from top-level `items` like select, radio and checkbox-group
 * (value, text | label, icon); `buttons` / `options.buttons` keep working.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import ButtonToggleGroupInput from '../../../../src/components/inputs/button-toggle-group/index.vue';
import { mountForm } from '../../helpers/mountForm';

const items = [
  { value: 'a', text: 'A' },
  { value: 'b', text: 'B' }
];

describe('ButtonToggleGroupInput - items', () => {
  it('renders one button per item, labelled by text', () => {
    const w = mount(ButtonToggleGroupInput, { props: { items, modelValue: null } });
    const buttons = w.findAll('button.btn-toggle');

    expect(buttons).toHaveLength(2);
    expect(buttons.map(b => b.text())).toEqual(['A', 'B']);
  });

  it('emits the value of the clicked button', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { items, modelValue: null } });

    await w.findAll('button.btn-toggle')[1].trigger('click');

    expect(w.emitted('update:modelValue')![0][0]).toBe('b');
  });

  it('takes the label of an item written with label, the icon and the disabled flag', () => {
    const w = mount(ButtonToggleGroupInput, {
      props: {
        items: [
          { value: 1, label: 'One', icon: 'i-one' },
          { value: 2, label: 'Two', disabled: true }
        ],
        modelValue: null
      }
    });
    const buttons = w.findAll('button.btn-toggle');

    expect(buttons[0].text()).toBe('One');
    expect(buttons[0].find('i.i-one').exists()).toBe(true);
    expect(buttons[1].attributes('disabled')).toBeDefined();
  });

  it('shows the value of an item that has no text or label', () => {
    const w = mount(ButtonToggleGroupInput, { props: { items: [{ value: 'x' }], modelValue: null } });

    expect(w.find('button.btn-toggle').text()).toBe('x');
  });

  it('buttons keep working, and win when both are given', () => {
    const w = mount(ButtonToggleGroupInput, {
      props: { buttons: [{ value: 'a', label: 'Old' }], items, modelValue: null }
    });

    expect(w.findAll('button.btn-toggle').map(b => b.text())).toEqual(['Old']);
  });

  it('multi-select works on items', async () => {
    const w = mount(ButtonToggleGroupInput, { props: { items, modelValue: ['a'], multiple: true } });

    await w.findAll('button.btn-toggle')[1].trigger('click');

    expect(w.emitted('update:modelValue')![0][0]).toEqual(['a', 'b']);
  });
});

describe('button-toggle-group in a form', () => {
  it('a schema with top-level items renders the buttons and a click on B sets the model to b', async () => {
    const wrapper = await mountForm([{ type: 'button-toggle-group', key: 'k', label: 'K', items }], {
      modelValue: { k: null }
    });
    const buttons = wrapper.findAll('button.btn-toggle');

    expect(buttons).toHaveLength(2);

    await buttons[1].trigger('click');

    const emitted = wrapper.emitted('update:modelValue')!;

    expect(emitted[emitted.length - 1][0]).toMatchObject({ k: 'b' });
  });

  it('the old options.buttons form still renders', async () => {
    const wrapper = await mountForm(
      [
        {
          type: 'button-toggle-group',
          key: 'k',
          label: 'K',
          options: {
            buttons: [
              { value: 'a', label: 'A' },
              { value: 'b', label: 'B' }
            ]
          }
        }
      ],
      { modelValue: { k: null } }
    );

    expect(wrapper.findAll('button.btn-toggle')).toHaveLength(2);
  });
});
