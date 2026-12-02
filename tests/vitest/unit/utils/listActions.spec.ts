import { describe, it, expect, vi } from 'vitest';

import { createListActions, stripRowKeys } from '../../../../src/utils/listActions';

function makeActions(listItems: any[], overrides: Record<string, any> = {}) {
  const options = {
    listItems,
    getItemInputs: () => [],
    getInputKey: () => 'items',
    isAtMinItems: false,
    isAtMaxItems: false,
    isDisabled: false,
    emitUpdate: vi.fn(),
    emitItemAdded: vi.fn(),
    emitItemRemoved: vi.fn(),
    ...overrides
  };
  return { actions: createListActions(options), options };
}

describe('createListActions', () => {
  it('exposes the item mutation callbacks', () => {
    const { actions } = makeActions([]);
    expect(typeof actions.createNewItem).toBe('function');
    expect(typeof actions.addItem).toBe('function');
    expect(typeof actions.removeItem).toBe('function');
    expect(typeof actions.duplicateItem).toBe('function');
    expect(typeof actions.clearAll).toBe('function');
  });

  it('addItem appends an item (no _key in the data) and emits item-added with its index', () => {
    const listItems = [{ _key: 'k1' }];
    const { actions, options } = makeActions(listItems);

    actions.addItem();

    expect(listItems).toHaveLength(2);
    expect(listItems[1]._key).toBeUndefined();
    expect(options.emitUpdate).toHaveBeenCalledTimes(1);
    expect(options.emitItemAdded).toHaveBeenCalledWith({
      item: listItems[1],
      index: 1
    });
  });

  it('addItem seeds values from getItemInputs', () => {
    const listItems: any[] = [];
    const { actions } = makeActions(listItems, {
      getItemInputs: () => [{ key: 'title', value: 'Default title' }, { key: 'count', value: 5 }, { key: 'noDefault' }]
    });

    actions.addItem();

    expect(listItems[0].title).toBe('Default title');
    expect(listItems[0].count).toBe(5);
    expect('noDefault' in listItems[0]).toBe(false);
  });

  it('addItem does nothing at maxItems or when disabled', () => {
    const listItems = [{ _key: 'k1' }];
    const atMax = makeActions(listItems, { isAtMaxItems: true });
    atMax.actions.addItem();
    expect(listItems).toHaveLength(1);
    expect(atMax.options.emitUpdate).not.toHaveBeenCalled();
    expect(atMax.options.emitItemAdded).not.toHaveBeenCalled();

    const disabled = makeActions(listItems, { isDisabled: true });
    disabled.actions.addItem();
    expect(listItems).toHaveLength(1);
    expect(disabled.options.emitItemAdded).not.toHaveBeenCalled();
  });

  it('removeItem splices the item and emits item-removed with item and index', () => {
    const listItems = [{ _key: 'k1' }, { _key: 'k2' }];
    const { actions, options } = makeActions(listItems);

    actions.removeItem(0);

    expect(listItems).toEqual([{ _key: 'k2' }]);
    expect(options.emitUpdate).toHaveBeenCalledTimes(1);
    expect(options.emitItemRemoved).toHaveBeenCalledWith({
      item: { _key: 'k1' },
      index: 0
    });
  });

  it('removeItem does nothing at minItems or when disabled', () => {
    const listItems = [{ _key: 'k1' }];
    const atMin = makeActions(listItems, { isAtMinItems: true });
    atMin.actions.removeItem(0);
    expect(listItems).toHaveLength(1);
    expect(atMin.options.emitItemRemoved).not.toHaveBeenCalled();

    const disabled = makeActions(listItems, { isDisabled: true });
    disabled.actions.removeItem(0);
    expect(listItems).toHaveLength(1);
    expect(disabled.options.emitItemRemoved).not.toHaveBeenCalled();
  });

  it('duplicateItem inserts a deep copy after the original without its legacy _key', () => {
    const listItems = [{ _key: 'k1', nested: { a: 1 } }];
    const { actions, options } = makeActions(listItems);

    actions.duplicateItem(0);

    expect(listItems).toHaveLength(2);
    expect(listItems[1]._key).toBeUndefined();
    expect(listItems[1].nested).toEqual({ a: 1 });
    expect(listItems[1].nested).not.toBe(listItems[0].nested);
    expect(options.emitItemAdded).toHaveBeenCalledWith({
      item: listItems[1],
      index: 1,
      duplicated: true
    });
    expect(options.emitUpdate).toHaveBeenCalledTimes(1);
  });

  it('duplicateItem does nothing at maxItems or when disabled', () => {
    const listItems = [{ _key: 'k1' }];
    const atMax = makeActions(listItems, { isAtMaxItems: true });
    atMax.actions.duplicateItem(0);
    expect(listItems).toHaveLength(1);
    expect(atMax.options.emitItemAdded).not.toHaveBeenCalled();

    const disabled = makeActions(listItems, { isDisabled: true });
    disabled.actions.duplicateItem(0);
    expect(listItems).toHaveLength(1);
    expect(disabled.options.emitItemAdded).not.toHaveBeenCalled();
  });

  it('clearAll empties the list and emits item-removed per item in order', () => {
    const listItems = [{ _key: 'k1' }, { _key: 'k2' }, { _key: 'k3' }];
    const { actions, options } = makeActions(listItems);

    actions.clearAll();

    expect(listItems).toHaveLength(0);
    expect(options.emitUpdate).toHaveBeenCalledTimes(1);
    expect(options.emitItemRemoved).toHaveBeenCalledTimes(3);
    expect(options.emitItemRemoved).toHaveBeenNthCalledWith(1, { item: { _key: 'k1' }, index: 0 });
    expect(options.emitItemRemoved).toHaveBeenNthCalledWith(2, { item: { _key: 'k2' }, index: 1 });
    expect(options.emitItemRemoved).toHaveBeenNthCalledWith(3, { item: { _key: 'k3' }, index: 2 });
  });

  it('clearAll does nothing when disabled', () => {
    const listItems = [{ _key: 'k1' }];
    const { actions, options } = makeActions(listItems, { isDisabled: true });

    actions.clearAll();

    expect(listItems).toHaveLength(1);
    expect(options.emitUpdate).not.toHaveBeenCalled();
    expect(options.emitItemRemoved).not.toHaveBeenCalled();
  });

  it('createNewItem returns a plain object without mutating the list', () => {
    const listItems: any[] = [];
    const { actions } = makeActions(listItems);

    const item = actions.createNewItem();

    expect(item._key).toBeUndefined();
    expect(listItems).toHaveLength(0);
  });

  it('works against a reactive ref value', async () => {
    const { ref } = await import('vue');
    const listRef = ref<any[]>([{ _key: 'k1' }]);
    const emitUpdate = vi.fn();
    const { actions } = makeActions(listRef.value, { emitUpdate });

    actions.addItem();

    expect(listRef.value).toHaveLength(2);
    expect(emitUpdate).toHaveBeenCalledTimes(1);
  });

  describe('row ids kept parallel to the items', () => {
    it('addItem pushes a fresh id, removeItem splices it, duplicateItem inserts a fresh id at i+1', () => {
      const listItems: any[] = [{ n: 'a' }, { n: 'b' }];
      const rowIds = ['ra', 'rb'];
      const { actions } = makeActions(listItems, { rowIds });

      actions.addItem();
      expect(rowIds).toHaveLength(3);
      expect(rowIds.slice(0, 2)).toEqual(['ra', 'rb']);
      expect(new Set(rowIds).size).toBe(3);

      actions.duplicateItem(0);
      expect(rowIds).toHaveLength(4);
      expect(rowIds[0]).toBe('ra');
      expect(rowIds[2]).toBe('rb');
      expect(new Set(rowIds).size).toBe(4);

      actions.removeItem(0);
      expect(rowIds).toHaveLength(3);
      expect(rowIds[1]).toBe('rb');
    });

    it('moveItem moves the id with its row and emits item-moved', () => {
      const listItems: any[] = [{ n: 'a' }, { n: 'b' }, { n: 'c' }];
      const rowIds = ['ra', 'rb', 'rc'];
      const emitMoved = vi.fn();
      const { actions, options } = makeActions(listItems, { rowIds });

      actions.moveItem(0, 2, emitMoved);

      expect(listItems.map(i => i.n)).toEqual(['b', 'c', 'a']);
      expect(rowIds).toEqual(['rb', 'rc', 'ra']);
      expect(options.emitUpdate).toHaveBeenCalledTimes(1);
      expect(emitMoved).toHaveBeenCalledWith({ item: { n: 'a' }, fromIndex: 0, toIndex: 2 });
    });

    it('clearAll empties the ids too', () => {
      const listItems: any[] = [{ n: 'a' }, { n: 'b' }];
      const rowIds = ['ra', 'rb'];
      const { actions } = makeActions(listItems, { rowIds });

      actions.clearAll();

      expect(rowIds).toEqual([]);
    });

    it('stripRowKeys drops a legacy _key without touching the input', () => {
      const row = { n: 'a', _key: 'k' };

      expect(stripRowKeys([row, 'x'])).toEqual([{ n: 'a' }, 'x']);
      expect(row._key).toBe('k');
    });
  });
});
