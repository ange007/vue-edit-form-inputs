/** Two forms on one page with a radio of the same key are two browser radio groups: both keep their checked option. */
import { describe, it, expect, beforeAll } from 'vitest';
import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const items = [
  { value: 'a', label: 'A' },
  { value: 'b', label: 'B' }
];
const schema = [{ type: 'radio', key: 'size', label: 'Size', items }];

describe.each(['native', 'bootstrap3', 'tailwind', 'vuetify3'])('%s radio in two forms', adapter => {
  it('keeps one checked radio per form', async () => {
    const global = adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined;
    // one app, two forms: the form-scoped ids keep the radios of the same key apart
    const host: any = mount(
      {
        render: () => [
          h(EditFormInputs as any, { schema, modelValue: { size: 'a' }, uiAdapter: adapter, class: 'first' }),
          h(EditFormInputs as any, { schema, modelValue: { size: 'b' }, uiAdapter: adapter, class: 'second' })
        ]
      },
      { global, attachTo: document.body }
    );
    const first = { element: host.element.parentElement.querySelector('.first') };
    const second = { element: host.element.parentElement.querySelector('.second') };

    for (let i = 0; i < 200 && document.querySelectorAll('input[type="radio"]').length < 4; i++) {
      await new Promise(resolve => setTimeout(resolve, 20));
    }

    await new Promise(resolve => setTimeout(resolve, 100));

    const checked = (w: any) =>
      Array.from(w.element.querySelectorAll('input[type="radio"]'))
        .filter((r: any) => r.checked)
        .map((r: any) => r.value);
    const names = (w: any) =>
      new Set(Array.from(w.element.querySelectorAll('input[type="radio"]')).map((r: any) => r.getAttribute('name')));

    expect(checked(first)).toEqual(['a']);
    expect(checked(second)).toEqual(['b']);
    expect(document.querySelectorAll('input[type="radio"]:checked')).toHaveLength(2);
    expect(names(first).size).toBe(1);
    expect([...names(first)][0]).not.toBe([...names(second)][0]);
    host.unmount();
  });
});
