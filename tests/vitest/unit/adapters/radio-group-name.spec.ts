/**
 * The radios of one field share a non-empty `name` (the browser's group: arrow keys, "1 of 3"),
 * and two fields do not share one.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' },
  { value: 'c', label: 'C' }
];

const mount = async (adapter: string, schema: any[]) => {
  const wrapper: any = await mountForm(
    schema,
    { modelValue: {}, uiAdapter: adapter },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  for (
    let i = 0;
    i < 200 && wrapper.element.querySelectorAll('input[type="radio"]').length < items.length * schema.length;
    i++
  ) {
    await new Promise(resolve => setTimeout(resolve, 20));
  }

  return wrapper;
};

const namesIn = (root: Element) =>
  Array.from(root.querySelectorAll<HTMLInputElement>('input[type="radio"]')).map(r => r.getAttribute('name'));

describe.each(['native', 'bootstrap3', 'tailwind', 'vuetify3'])('%s radio group name', adapter => {
  it('every radio of a field shares one non-empty name, different from the other field', async () => {
    const wrapper = await mount(adapter, [
      { type: 'radio', key: 'size', label: 'Size', items },
      { type: 'radio', key: 'color', label: 'Color', items }
    ]);
    const [first, second] = Array.from(wrapper.element.querySelectorAll('.form-input-wrapper')) as Element[];
    const a = namesIn(first);
    const b = namesIn(second);

    expect(a).toHaveLength(3);
    expect(b).toHaveLength(3);
    expect(new Set(a).size).toBe(1);
    expect(new Set(b).size).toBe(1);
    expect(a[0]).toBeTruthy();
    expect(b[0]).toBeTruthy();
    expect(a[0]).not.toBe(b[0]);
    wrapper.unmount();
  });

  it('uses the schema name when given', async () => {
    const wrapper = await mount(adapter, [{ type: 'radio', key: 'size', name: 'shirt_size', label: 'Size', items }]);

    expect(new Set(namesIn(wrapper.element))).toEqual(new Set(['shirt_size']));
    wrapper.unmount();
  });
});
