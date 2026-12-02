// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const loads = vi.hoisted(() => ({ combobox: 0 }));

vi.mock('../../../../src/components/inputs/select-search/index.vue', () => {
  loads.combobox++;

  return { default: { name: 'StubCombobox', render: () => null } };
});

const listSchema = [
  {
    type: 'list',
    key: 'rows',
    label: 'Rows',
    inputs: [{ key: 'name', type: 'text', label: 'Name', validation: ['required'] }]
  }
];

const mountForm = (schema: any[], modelValue: Record<string, any>) =>
  mount(EditFormInputs as any, { props: { modelValue, schema, isFlatten: true } });

describe('validate()/submit() right after mount, before the lazy structures have loaded', () => {
  it('a list row with an empty required field is reported invalid', async () => {
    const wrapper = mountForm(listSchema, { rows: [{ name: '' }] });
    const result = await (wrapper.vm as any).validate();

    expect(result.valid).toBe(false);
  });

  it('submit() emits invalid, not submit, for an empty required list row', async () => {
    const wrapper = mountForm(listSchema, { rows: [{ name: '' }] });
    const accepted = await (wrapper.vm as any).submit();

    expect(accepted).toBe(false);
    expect(wrapper.emitted('submit')).toBeUndefined();
    expect(wrapper.emitted('invalid')).toBeTruthy();
  });

  it('starts loading the lazy field types the schema uses at mount, before any field renders', async () => {
    const wrapper = mountForm([{ type: 'combobox', key: 'city', label: 'City', params: { items: ['a'] } }], {
      city: ''
    });

    expect(loads.combobox).toBe(1);
    expect(wrapper.find('.form-input-wrapper').exists()).toBe(false);
  });

  it('a required lazy combobox is reported invalid', async () => {
    const schema = [
      {
        type: 'select-search',
        key: 'city',
        label: 'City',
        validation: ['required'],
        params: { items: ['a', 'b'] }
      }
    ];
    const wrapper = mountForm(schema, { city: '' });
    const accepted = await (wrapper.vm as any).submit();

    expect(accepted).toBe(false);
    expect(wrapper.emitted('submit')).toBeUndefined();
  });

  it('a valid list still submits', async () => {
    const wrapper = mountForm(listSchema, { rows: [{ name: 'x' }] });
    const accepted = await (wrapper.vm as any).submit();

    expect(accepted).toBe(true);
    expect(wrapper.emitted('submit')).toBeTruthy();
  });
});
