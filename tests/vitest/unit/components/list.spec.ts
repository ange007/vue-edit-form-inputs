import { describe, it, expect, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import List from '../../../../src/components/structure/List/index.vue';

function makeListInput(key = 'items', opts: Record<string, any> = {}, inputs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'My List',
    getOption: (name: string, fallback: any = undefined) => {
      const defaults: Record<string, any> = {
        allowAdd: true,
        allowRemove: true,
        allowReorder: true,
        allowSort: true,
        allowDuplicate: true,
        allowClearAll: true,
        showItemHeaders: true,
        showItemCount: true,
        showListInfo: true,
        minItems: 0,
        maxItems: null,
        addButtonText: 'Add Item',
        emptyText: 'No items yet.',
        itemLabelTemplate: 'Item {index}',
        ...opts
      };
      return name in defaults ? defaults[name] : fallback;
    },
    getInputs: () => inputs,
    toObject: () => ({ key, inputs }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' },
  ListHeader: { template: '<div class="list-header-stub"><slot name="controls" /></div>' },
  ListEmptyState: { template: '<div class="list-empty-stub"><slot name="action" /></div>' },
  ListItem: { template: '<div class="list-item-stub"><slot /></div>' }
};

describe('List', () => {
  describe('Initialization', () => {
    it('starts with empty listItems when no value given', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), value: [] },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.listItems).toEqual([]);
      expect(wrapper.vm.itemCount).toBe(0);
    });

    it('initializes listItems from value prop (array)', () => {
      const initial = [
        { _key: 'k1', text: 'Hello' },
        { _key: 'k2', text: 'World' }
      ];
      const wrapper = mount(List, {
        props: { input: makeListInput(), value: initial },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.listItems).toHaveLength(2);
      expect(wrapper.vm.listItems[0].text).toBe('Hello');
      expect(wrapper.vm.listItems[1].text).toBe('World');
    });

    it('initializes listItems from modelValue prop (takes priority over value)', () => {
      const initial = [{ _key: 'k1', text: 'From modelValue' }];
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          modelValue: initial,
          value: [{ _key: 'k2', text: 'From value' }]
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.listItems[0].text).toBe('From modelValue');
    });

    it('ignores non-array modelValue, starts empty', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), modelValue: { bad: 'object' } as any },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.listItems).toEqual([]);
    });

    it('updates listItems reactively when modelValue prop changes', async () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), modelValue: [] },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.listItems).toHaveLength(0);

      await wrapper.setProps({ modelValue: [{ _key: 'k1', name: 'Alice' }] });
      await wrapper.vm.$nextTick();
      expect(wrapper.vm.listItems).toHaveLength(1);
      expect(wrapper.vm.listItems[0].name).toBe('Alice');
    });
  });

  describe('addItem()', () => {
    it('adds a new item without writing a _key into the data', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), value: [] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.addItem();
      expect(wrapper.vm.listItems).toHaveLength(1);
      expect(wrapper.vm.listItems[0]._key).toBeUndefined();
      expect(wrapper.vm.rowIds).toHaveLength(1);
    });

    it('adds item with default values from input schema', () => {
      const inputs = [
        { key: 'title', type: 'text', value: 'Default title' },
        { key: 'active', type: 'checkbox', value: true }
      ];
      const wrapper = mount(List, {
        props: { input: makeListInput('items', {}, inputs), value: [] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.addItem();
      expect(wrapper.vm.listItems[0].title).toBe('Default title');
      expect(wrapper.vm.listItems[0].active).toBe(true);
    });

    it('emits item-added event', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), value: [] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.addItem();
      const emitted = wrapper.emitted('item-added');
      expect(emitted).toBeTruthy();
      expect(emitted![0][0]).toMatchObject({ index: 0 });
    });

    it('emits update:modelValue with updated list', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput('items'), value: [] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.addItem();
      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted).toBeTruthy();
      const payload = emitted![0][0] as any;
      expect(payload).toHaveProperty('items');
      expect(Array.isArray(payload.items)).toBe(true);
      expect(payload.items).toHaveLength(1);
    });

    it('does not add item when maxItems reached', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { maxItems: 2 }),
          value: [{ _key: 'k1' }, { _key: 'k2' }]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.addItem();
      expect(wrapper.vm.listItems).toHaveLength(2);
    });
  });

  describe('removeItem(index)', () => {
    it('removes item at given index', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [
            { _key: 'k1', n: 'A' },
            { _key: 'k2', n: 'B' },
            { _key: 'k3', n: 'C' }
          ]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.removeItem(1);
      expect(wrapper.vm.listItems).toHaveLength(2);
      expect(wrapper.vm.listItems[0].n).toBe('A');
      expect(wrapper.vm.listItems[1].n).toBe('C');
    });

    it('emits item-removed with correct item and index', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [
            { _key: 'k1', n: 'A' },
            { _key: 'k2', n: 'B' }
          ]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.removeItem(0);
      const emitted = wrapper.emitted('item-removed');
      expect(emitted).toBeTruthy();
      expect(emitted![0][0]).toMatchObject({ item: { n: 'A' }, index: 0 });
    });

    it('does not remove when minItems constraint is reached', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { minItems: 2 }),
          value: [{ _key: 'k1' }, { _key: 'k2' }]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.removeItem(0);
      expect(wrapper.vm.listItems).toHaveLength(2);
    });

    it('emits all 4 events after removal', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), value: [{ _key: 'k1' }] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.removeItem(0);
      expect(wrapper.emitted('update:modelValue')).toBeTruthy();
      expect(wrapper.emitted('update:value')).toBeTruthy();
      expect(wrapper.emitted('update:data')).toBeTruthy();
      expect(wrapper.emitted('input')).toBeTruthy();
    });
  });

  describe('duplicateItem(index)', () => {
    it('inserts a copy after the original with a new _key', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [{ _key: 'orig', text: 'Original', num: 42 }]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.duplicateItem(0);
      expect(wrapper.vm.listItems).toHaveLength(2);
      expect(wrapper.vm.listItems[1].text).toBe('Original');
      expect(wrapper.vm.listItems[1].num).toBe(42);
      expect(wrapper.vm.listItems[1]._key).not.toBe('orig');
    });

    it('emits item-added with duplicated: true', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), value: [{ _key: 'k1', text: 'A' }] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.duplicateItem(0);
      const emitted = wrapper.emitted('item-added');
      expect(emitted).toBeTruthy();
      expect(emitted![0][0]).toMatchObject({ index: 1, duplicated: true });
    });

    it('does not duplicate when maxItems reached', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { maxItems: 1 }),
          value: [{ _key: 'k1' }]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.duplicateItem(0);
      expect(wrapper.vm.listItems).toHaveLength(1);
    });
  });

  describe('moveItem(fromIndex, toIndex)', () => {
    it('moves item from one position to another', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [
            { _key: 'k1', n: 'A' },
            { _key: 'k2', n: 'B' },
            { _key: 'k3', n: 'C' }
          ]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.moveItem(0, 2);
      expect(wrapper.vm.listItems[0].n).toBe('B');
      expect(wrapper.vm.listItems[1].n).toBe('C');
      expect(wrapper.vm.listItems[2].n).toBe('A');
    });

    it('emits item-moved with fromIndex and toIndex', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [
            { _key: 'k1', n: 'A' },
            { _key: 'k2', n: 'B' }
          ]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.moveItem(1, 0);
      const emitted = wrapper.emitted('item-moved');
      expect(emitted).toBeTruthy();
      expect(emitted![0][0]).toMatchObject({ fromIndex: 1, toIndex: 0 });
    });
  });

  describe('clearAll()', () => {
    it('removes all items', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [{ _key: 'k1' }, { _key: 'k2' }, { _key: 'k3' }]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.clearAll();
      expect(wrapper.vm.listItems).toHaveLength(0);
    });

    it('emits item-removed for each removed item', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput(), value: [{ _key: 'k1' }, { _key: 'k2' }] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.clearAll();
      const emitted = wrapper.emitted('item-removed');
      expect(emitted).toHaveLength(2);
    });

    it('emits update:modelValue with empty array', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput('items'), value: [{ _key: 'k1' }] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.clearAll();
      const emitted = wrapper.emitted('update:modelValue')!;
      const payload = emitted[emitted.length - 1][0] as any;
      expect(payload.items).toEqual([]);
    });
  });

  describe('onItemUpdate(index, data)', () => {
    it('merges new data into the item at given index', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [
            { _key: 'k1', title: 'Old', color: 'red' },
            { _key: 'k2', title: 'Other' }
          ]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onItemUpdate(0, { title: 'New' });
      expect(wrapper.vm.listItems[0].title).toBe('New');
      expect(wrapper.vm.listItems[0].color).toBe('red'); // preserved
      expect(wrapper.vm.listItems[1].title).toBe('Other'); // sibling untouched
    });

    it('does not affect other items when one item updates', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput(),
          value: [
            { _key: 'k1', v: 1 },
            { _key: 'k2', v: 2 },
            { _key: 'k3', v: 3 }
          ]
        },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onItemUpdate(1, { v: 99 });
      expect(wrapper.vm.listItems[0].v).toBe(1);
      expect(wrapper.vm.listItems[1].v).toBe(99);
      expect(wrapper.vm.listItems[2].v).toBe(3);
    });

    it('emits update:modelValue after item update', () => {
      const wrapper = mount(List, {
        props: { input: makeListInput('items'), value: [{ _key: 'k1', v: 1 }] },
        global: { stubs: globalStubs }
      });
      wrapper.vm.onItemUpdate(0, { v: 99 });
      const emitted = wrapper.emitted('update:modelValue');
      expect(emitted).toBeTruthy();
    });
  });

  describe('Computed constraints', () => {
    it('isAtMinItems is true when at minimum', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { minItems: 2 }),
          value: [{ _key: 'k1' }, { _key: 'k2' }]
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.isAtMinItems).toBe(true);
    });

    it('isAtMaxItems is true when at maximum', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { maxItems: 3 }),
          value: [{ _key: 'k1' }, { _key: 'k2' }, { _key: 'k3' }]
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.isAtMaxItems).toBe(true);
    });

    it('getFormattedItemLabel uses itemLabelTemplate', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { itemLabelTemplate: 'Row {index}' }),
          value: []
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.getFormattedItemLabel(0)).toBe('Row 1');
      expect(wrapper.vm.getFormattedItemLabel(4)).toBe('Row 5');
    });
  });

  describe('getItemInputs()', () => {
    it('reads template from schema.options.template', () => {
      const template = [{ key: 'title', type: 'text', label: 'Title' }];
      const input = makeListInput('items');
      (input as any).toObject = () => ({ key: 'items', options: { template } });
      const wrapper = mount(List, {
        props: { input, value: [] },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.getItemInputs()).toEqual(template);
    });

    it('wraps non-array template (single object) in array', () => {
      const columnsObj = { type: 'columns', columns: [] };
      const input = makeListInput('items');
      (input as any).toObject = () => ({ key: 'items', options: { template: columnsObj } });
      const wrapper = mount(List, {
        props: { input, value: [] },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.getItemInputs()).toEqual([columnsObj]);
    });
  });

  describe('Key-based data extraction', () => {
    it('extracts listItems by key when value is an object keyed by list key', () => {
      const listData = [{ _key: 'k1', text: 'Hello' }];
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items'),
          modelValue: { items: listData }
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.listItems).toHaveLength(1);
      expect(wrapper.vm.listItems[0].text).toBe('Hello');
    });
  });

  describe('PHP option name compatibility', () => {
    it('allowRemove reads PHP can-remove option (kebab-case)', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { 'can-remove': false }),
          value: []
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.allowRemove).toBe(false);
    });

    it('allowSort reads PHP can-sort option (kebab-case)', () => {
      const wrapper = mount(List, {
        props: {
          input: makeListInput('items', { 'can-sort': false }),
          value: []
        },
        global: { stubs: globalStubs }
      });
      expect(wrapper.vm.allowSort).toBe(false);
    });
  });
});
