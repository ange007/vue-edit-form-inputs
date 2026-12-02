/**
 * The vuetify3 select reads the items the way every other adapter does: { value, text } and
 * { value, label } (VSelect alone looks for `title` and shows [object Object]).
 */
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import SelectInput from '../../../../src/components/inputs/select/index.vue';
import '../../../../src/entries/adapters/vuetify3';

beforeAll(warmVuetify, 120000);

const mounted: any[] = [];

afterEach(() => {
  mounted.splice(0).forEach(w => w.unmount());
  document.body.innerHTML = '';
});

const mountSelect = async (items: any[], props: Record<string, any> = {}) => {
  const wrapper = mount(SelectInput, {
    props: { adapter: 'vuetify3', modelValue: null, items, ...props },
    global: { plugins: [makeVuetify()] },
    attachTo: document.body
  });

  mounted.push(wrapper);
  for (let i = 0; i < 200 && !wrapper.find('.v-select').exists(); i++) {
    await flushPromises();
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  await flushPromises();

  return wrapper;
};

const openMenu = async (wrapper: any) => {
  await wrapper.find('.v-field').trigger('mousedown');
  for (let i = 0; i < 50 && document.querySelectorAll('.v-list-item').length === 0; i++) {
    await flushPromises();
    await new Promise(resolve => setTimeout(resolve, 20));
  }
};

const itemTexts = () =>
  Array.from(document.querySelectorAll('.v-list-item-title')).map(el => (el.textContent || '').trim());

describe('vuetify3 select items', () => {
  it('shows the label of { value, label } items and picking one sets its value', async () => {
    const wrapper = await mountSelect([
      { value: 'a', label: 'Alpha' },
      { value: 'x', label: 'Xi' }
    ]);

    await openMenu(wrapper);
    expect(itemTexts()).toEqual(['Alpha', 'Xi']);

    (document.querySelectorAll('.v-list-item')[0] as HTMLElement).click();
    await flushPromises();

    const emitted = wrapper.emitted('update:modelValue')!;

    expect(emitted[emitted.length - 1][0]).toBe('a');
  });

  it('shows the text of { value, text } items and picking one sets its value', async () => {
    const wrapper = await mountSelect([
      { value: 'b', text: 'Beta' },
      { value: 'y', text: 'Upsilon' }
    ]);

    await openMenu(wrapper);
    expect(itemTexts()).toEqual(['Beta', 'Upsilon']);

    (document.querySelectorAll('.v-list-item')[0] as HTMLElement).click();
    await flushPromises();

    const emitted = wrapper.emitted('update:modelValue')!;

    expect(emitted[emitted.length - 1][0]).toBe('b');
  });

  it('shows the selected item text in the field', async () => {
    const wrapper = await mountSelect([{ value: 'a', label: 'Alpha' }], { modelValue: 'a' });

    expect(wrapper.find('.v-select__selection').text()).toBe('Alpha');
  });

  it('takes scalar items and keeps a disabled item disabled', async () => {
    const wrapper = await mountSelect(['one', { value: 'two', text: 'Two', disabled: true }]);

    await openMenu(wrapper);
    expect(itemTexts()).toEqual(['one', 'Two']);
    expect(document.querySelectorAll('.v-list-item')[1].classList.contains('v-list-item--disabled')).toBe(true);
  });
});
