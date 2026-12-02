/**
 * A readonly select ignores an edit: the model stays, and the browser's <select> shows the model's option
 * again (it used to keep displaying the option the user picked while the model said otherwise). The control
 * stays focusable and announced as readonly (`aria-readonly`).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', text: 'Beta' },
  { value: 3, text: 'Three' }
];

const mountSelect = async (adapter: string, field: any = {}, model: any = 'a') => {
  const wrapper: any = await mountForm([{ type: 'select', key: 'f', label: 'F', items, readonly: true, ...field }], {
    modelValue: { f: model },
    uiAdapter: adapter
  });

  for (let i = 0; i < 200 && !wrapper.element.querySelector('select'); i++) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }

  await new Promise(resolve => setTimeout(resolve, 50));

  return wrapper;
};

const pick = async (select: HTMLSelectElement, value: string) => {
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await new Promise(resolve => setTimeout(resolve, 50));
};

describe.each(['native', 'bootstrap3', 'tailwind'])('%s: a readonly select', adapter => {
  it('shows the model value again after an edit, and the model stays', async () => {
    const wrapper = await mountSelect(adapter);
    const select = wrapper.element.querySelector('select') as HTMLSelectElement;

    expect(select.value).toBe('a');
    await pick(select, 'b');

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(select.value).toBe('a');
    expect(
      select.getAttribute('aria-readonly') ?? select.closest('[aria-readonly="true"]')?.getAttribute('aria-readonly')
    ).toBe('true');
    expect(select.disabled).toBe(false);
    wrapper.unmount();
  });

  it('shows a numeric model value again', async () => {
    const wrapper = await mountSelect(adapter, {}, 3);
    const select = wrapper.element.querySelector('select') as HTMLSelectElement;

    expect(select.value).toBe('3');
    await pick(select, 'a');
    expect(select.value).toBe('3');
    wrapper.unmount();
  });

  it('an editable select still takes the edit', async () => {
    const wrapper = await mountSelect(adapter, { readonly: false });
    const select = wrapper.element.querySelector('select') as HTMLSelectElement;

    await pick(select, 'b');
    expect(wrapper.emitted('update:modelValue')?.length).toBeGreaterThan(0);
    expect(select.value).toBe('b');
    wrapper.unmount();
  });
});
