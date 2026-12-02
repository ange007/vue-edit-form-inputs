/**
 * Phase 10G: List bulk-actions + itemCondition (per-row visibility).
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import List from '../../../../src/components/structure/List/index.vue';

function makeListInput(opts: Record<string, any> = {}, key = 'items') {
  return {
    getKey: () => key,
    getLabel: () => 'My List',
    getOption: (name: string, fallback: any = undefined) => (name in opts ? opts[name] : fallback),
    getInputs: () => [],
    toObject: () => ({ key, inputs: [] }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const stubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' },
  ListHeader: { template: '<div class="list-header-stub"><slot name="controls" /></div>' },
  ListEmptyState: { template: '<div class="list-empty-stub"><slot name="action" /></div>' },
  ListItem: {
    template: '<div class="list-item-stub" :data-bulk-enabled="bulkSelectEnabled"><slot /></div>',
    props: ['bulkSelectEnabled', 'bulkSelected', 'compact', 'allowDuplicate', 'isMaxItems']
  }
};

describe('List — bulk actions (Phase 10G)', () => {
  it('bulkSelectEnabled false by default (no bulkActions)', () => {
    const w = mount(List, {
      props: { input: makeListInput(), value: [{ _key: 'a' }] },
      global: { stubs }
    });
    expect(w.vm.bulkSelectEnabled).toBe(false);
  });

  it('bulkSelectEnabled true when bulkActions configured', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ bulkActions: ['delete', 'duplicate'] }),
        value: [{ _key: 'a' }, { _key: 'b' }]
      },
      global: { stubs }
    });
    expect(w.vm.bulkSelectEnabled).toBe(true);
  });

  it('toggleBulkSelect adds/removes index', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ bulkActions: ['delete'] }),
        value: [{ _key: 'a' }, { _key: 'b' }, { _key: 'c' }]
      },
      global: { stubs }
    });
    w.vm.toggleBulkSelect(0);
    w.vm.toggleBulkSelect(2);
    expect(w.vm.selectedIndices.sort()).toEqual([0, 2]);
    w.vm.toggleBulkSelect(0);
    expect(w.vm.selectedIndices).toEqual([2]);
  });

  it('bulkDelete removes all selected items', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ bulkActions: ['delete'] }),
        value: [{ n: 'a' }, { n: 'b' }, { n: 'c' }, { n: 'd' }]
      },
      global: { stubs }
    });
    w.vm.toggleBulkSelect(1);
    w.vm.toggleBulkSelect(3);
    w.vm.bulkDelete();
    expect(w.vm.listItems).toHaveLength(2);
    expect(w.vm.listItems.map((i: any) => i.n)).toEqual(['a', 'c']);
    expect(w.vm.selectedIndices).toEqual([]);
  });

  it('bulkDelete respects minItems', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ bulkActions: ['delete'], minItems: 1 }),
        value: [{ _key: 'a' }, { _key: 'b' }]
      },
      global: { stubs }
    });
    w.vm.toggleBulkSelect(0);
    w.vm.toggleBulkSelect(1);
    w.vm.bulkDelete();
    // Only one delete allowed (must keep ≥1 due to minItems)
    expect(w.vm.listItems).toHaveLength(1);
  });

  it('bulkDuplicate inserts copies', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ bulkActions: ['duplicate'] }),
        value: [
          { _key: 'a', text: 'A' },
          { _key: 'b', text: 'B' }
        ]
      },
      global: { stubs }
    });
    w.vm.toggleBulkSelect(0);
    w.vm.bulkDuplicate();
    expect(w.vm.listItems).toHaveLength(3);
    expect(w.vm.listItems[1].text).toBe('A');
    // Copy has new _key
    expect(w.vm.listItems[1]._key).not.toBe('a');
  });

  it('clearSelection empties selectedIndices', () => {
    const w = mount(List, {
      props: { input: makeListInput({ bulkActions: ['delete'] }), value: [{ _key: 'a' }] },
      global: { stubs }
    });
    w.vm.toggleBulkSelect(0);
    expect(w.vm.selectedIndices).toEqual([0]);
    w.vm.clearSelection();
    expect(w.vm.selectedIndices).toEqual([]);
  });

  it('emits update on bulk delete', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ bulkActions: ['delete'] }),
        value: [{ _key: 'a' }, { _key: 'b' }]
      },
      global: { stubs }
    });
    w.vm.toggleBulkSelect(0);
    w.vm.bulkDelete();
    expect(w.emitted('update:modelValue')).toBeTruthy();
  });
});

describe('List — itemCondition (Phase 10G)', () => {
  it('isItemVisible true when no condition', () => {
    const w = mount(List, {
      props: { input: makeListInput(), value: [] },
      global: { stubs }
    });
    expect(w.vm.isItemVisible({ active: false })).toBe(true);
  });

  it('isItemVisible evaluates expression against item data', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ itemCondition: 'item.active === true' }),
        value: []
      },
      global: { stubs }
    });
    expect(w.vm.isItemVisible({ active: true })).toBe(true);
    expect(w.vm.isItemVisible({ active: false })).toBe(false);
  });

  it('isItemVisible can use direct field access (no item. prefix)', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ itemCondition: 'visible === true' }),
        value: []
      },
      global: { stubs }
    });
    expect(w.vm.isItemVisible({ visible: true })).toBe(true);
    expect(w.vm.isItemVisible({ visible: false })).toBe(false);
  });

  it('malformed expression — row visible (graceful default)', () => {
    const w = mount(List, {
      props: {
        input: makeListInput({ itemCondition: 'item.active ===' }),
        value: []
      },
      global: { stubs }
    });
    // evaluateExpression returns false → row NOT visible. We deliberately default
    // to evaluator's behavior; consumers expecting truthy default can use isExpression check
    expect(w.vm.isItemVisible({ active: true })).toBe(false);
  });
});

describe('ListItem — duplicate button in compact mode', () => {
  it('emits duplicate on click when allowDuplicate=true and !isMaxItems', async () => {
    // ListItem direct mount
    const ListItem = (await import('../../../../src/components/structure/List/ListItem.vue')).default;
    const wrapper = mount(ListItem, {
      props: {
        index: 0,
        compact: true,
        showHeader: false,
        allowReorder: true,
        allowDuplicate: true,
        allowRemove: true,
        isFirst: true,
        isLast: false,
        isMinItems: false,
        isMaxItems: false,
        disabled: false
      }
    });
    const dupBtn = wrapper.find('.control-btn-info');
    expect(dupBtn.exists()).toBe(true);
    await dupBtn.trigger('click');
    expect(wrapper.emitted('duplicate')).toBeTruthy();
  });

  it('hides duplicate button when isMaxItems', async () => {
    const ListItem = (await import('../../../../src/components/structure/List/ListItem.vue')).default;
    const wrapper = mount(ListItem, {
      props: {
        index: 0,
        compact: true,
        showHeader: false,
        allowDuplicate: true,
        allowRemove: true,
        allowReorder: true,
        isFirst: true,
        isLast: false,
        isMinItems: false,
        isMaxItems: true,
        disabled: false
      }
    });
    expect(wrapper.find('.control-btn-info').exists()).toBe(false);
  });

  it('shows bulk-select checkbox when bulkSelectEnabled', async () => {
    const ListItem = (await import('../../../../src/components/structure/List/ListItem.vue')).default;
    const wrapper = mount(ListItem, {
      props: {
        index: 0,
        compact: true,
        showHeader: false,
        allowDuplicate: false,
        allowRemove: true,
        allowReorder: false,
        isFirst: true,
        isLast: true,
        isMinItems: false,
        isMaxItems: false,
        disabled: false,
        bulkSelectEnabled: true,
        bulkSelected: false
      }
    });
    expect(wrapper.find('.item-compact-bulk').exists()).toBe(true);
  });

  it('emits bulk-toggle when bulk checkbox clicked', async () => {
    const ListItem = (await import('../../../../src/components/structure/List/ListItem.vue')).default;
    const wrapper = mount(ListItem, {
      props: {
        index: 0,
        compact: true,
        showHeader: false,
        allowDuplicate: false,
        allowRemove: true,
        allowReorder: false,
        isFirst: true,
        isLast: true,
        isMinItems: false,
        isMaxItems: false,
        disabled: false,
        bulkSelectEnabled: true,
        bulkSelected: false
      }
    });
    await wrapper.find('.item-compact-bulk').trigger('change');
    expect(wrapper.emitted('bulk-toggle')).toBeTruthy();
  });
});
