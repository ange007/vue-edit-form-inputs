/**
 * List row identity: a row keeps its DOM node while its fields are edited and while rows are
 * moved, the saved data never carries a `_key`, a new row never inherits a removed row's nested
 * objects, and selecting a row for a bulk action does not hide the others.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { waitFor } from '../../helpers/waitFor';

const listSchema = (options: Record<string, any> = {}) => [
  {
    type: 'list',
    key: 'items',
    label: 'Items',
    ...options,
    inputs: [{ key: 'name', type: 'text', label: 'Name' }]
  }
];

async function mountList(items: any[], options: Record<string, any> = {}) {
  const wrapper = mount(EditFormInputs, {
    props: { modelValue: { items }, schema: listSchema(options) as any },
    attachTo: document.body
  });
  await waitFor(() => wrapper.findComponent({ name: 'List' }).exists());
  await flushPromises();
  await flushPromises();

  return wrapper;
}

const rows = (wrapper: any) => wrapper.findAll('.list-items > *');
const lastEmitted = (wrapper: any) => {
  const events = wrapper.emitted('update:modelValue') || [];

  return events[events.length - 1]?.[0];
};

describe('CompactList row identity', () => {
  const compactSchema = [
    { type: 'compact-list', key: 'stats', label: 'Stats', inputs: [{ type: 'text', key: 'label', label: 'Label' }] }
  ];

  it('typing keeps the row element, a removed row leaves the others in place, no _key is emitted', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: {
          stats: [
            { label: 'a', _key: 'k' },
            { label: 'b', _key: 'k' }
          ]
        },
        schema: compactSchema as any,
        options: { isFlatten: false }
      },
      attachTo: document.body
    });
    await waitFor(() => wrapper.findComponent({ name: 'CompactList' }).exists());
    await flushPromises();
    await flushPromises();
    const before = wrapper.findAll('.cl-item').map((r: any) => r.element);

    await wrapper.findAll('.cl-item input')[0].setValue('ax');
    await flushPromises();
    await wrapper.findAll('.cl-item input')[0].setValue('axy');
    await flushPromises();

    const typed = wrapper.findAll('.cl-item').map((r: any) => r.element);
    expect(typed).toEqual(before);

    await wrapper.findAll('button.cl-remove')[0].trigger('click');
    await flushPromises();
    const after = wrapper.findAll('.cl-item').map((r: any) => r.element);
    expect(after).toEqual([before[1]]);
    expect(JSON.stringify(lastEmitted(wrapper))).not.toContain('_key');
    wrapper.unmount();
  });
});

describe('List row identity', () => {
  it('typing in a row keeps its DOM element and focus', async () => {
    const wrapper = await mountList([{ name: 'a' }, { name: 'b' }]);
    const before = rows(wrapper).map((r: any) => r.element);
    const input = wrapper.findAll('.list-items input')[0];

    (input.element as HTMLInputElement).focus();
    for (const text of ['ax', 'axy', 'axyz']) {
      await input.setValue(text);
      await flushPromises();
    }

    const after = rows(wrapper).map((r: any) => r.element);
    expect(after).toHaveLength(2);
    expect(after[0]).toBe(before[0]);
    expect(after[1]).toBe(before[1]);
    expect(document.activeElement).toBe(wrapper.findAll('.list-items input')[0].element);
    wrapper.unmount();
  });

  it('moveItem moves the DOM node together with its row', async () => {
    const wrapper = await mountList([{ name: 'a' }, { name: 'b' }, { name: 'c' }]);
    const list: any = wrapper.findComponent({ name: 'List' });
    const [r0, r1, r2] = rows(wrapper).map((r: any) => r.element);

    list.vm.moveItem(0, 2);
    await flushPromises();

    const after = rows(wrapper).map((r: any) => r.element);
    expect(after).toEqual([r1, r2, r0]);
    wrapper.unmount();
  });

  it('the emitted payload carries no _key, and incoming _key is dropped', async () => {
    const wrapper = await mountList([
      { name: 'a', _key: 'k1' },
      { name: 'b', _key: 'k2' }
    ]);
    const list: any = wrapper.findComponent({ name: 'List' });

    list.vm.addItem();
    list.vm.duplicateItem(0);
    await flushPromises();

    const payload = lastEmitted(wrapper);
    expect(payload.items).toHaveLength(4);
    expect(JSON.stringify(payload)).not.toContain('_key');
    wrapper.unmount();
  });

  it('nested objects of a removed row do not appear in a newly added row', async () => {
    const wrapper = await mountList([{ name: 'a', meta: { secret: 'old' } }]);
    const list: any = wrapper.findComponent({ name: 'List' });

    list.vm.removeItem(0);
    await flushPromises();
    list.vm.addItem();
    await flushPromises();
    await wrapper.findAll('.list-items input')[0].setValue('fresh');
    await flushPromises();

    const payload = lastEmitted(wrapper);
    expect(payload.items).toEqual([{ name: 'fresh' }]);
    wrapper.unmount();
  });

  it('a row form with replaceOnSync takes a replaced model whole', async () => {
    const wrapper = mount(EditFormInputs, {
      props: {
        modelValue: { name: 'a', meta: { secret: 'old' } },
        schema: [{ key: 'name', type: 'text', label: 'Name' }] as any,
        options: { replaceOnSync: true }
      }
    });
    await flushPromises();

    await wrapper.setProps({ modelValue: { name: 'z', meta: { fresh: true } } });
    await flushPromises();

    expect((wrapper.vm as any).data).toEqual({ name: 'z', meta: { fresh: true } });
    wrapper.unmount();
  });

  it('selecting a row for a bulk action keeps all rows visible', async () => {
    const wrapper = await mountList([{ name: 'a' }, { name: 'b' }, { name: 'c' }], { bulkActions: ['delete'] });
    const list: any = wrapper.findComponent({ name: 'List' });

    list.vm.toggleBulkSelect(1);
    await flushPromises();

    expect(wrapper.find('.list-bulk-toolbar').exists()).toBe(true);
    expect(rows(wrapper)).toHaveLength(3);
    wrapper.unmount();
  });
});
