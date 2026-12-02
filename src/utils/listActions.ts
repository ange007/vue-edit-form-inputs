let rowIdCounter = 0;

/** A fresh row identity. Lives beside the data (never inside it), so it cannot leak into the payload. */
export function nextRowId(): string {
  rowIdCounter += 1;

  return `row_${rowIdCounter}`;
}

/** Fresh ids for an externally supplied list of `count` rows. */
export function createRowIds(count: number): string[] {
  return Array.from({ length: count }, () => nextRowId());
}

/** Incoming rows without a legacy `_key` (never read as an identity: copies share it), dropped on the way in. */
export function stripRowKeys(rows: any[]): any[] {
  return rows.map(withoutRowKey);
}

/** One row without a legacy `_key` (a copy; the input is untouched). */
export function withoutRowKey(row: any): any {
  if (row && typeof row === 'object' && !Array.isArray(row) && '_key' in row) {
    const copy = { ...row };

    delete copy._key;

    return copy;
  }

  return row;
}

export interface ListActionsOptions {
  listItems: any[];
  /** Row ids parallel to `listItems`; mirrored by every mutation when given. */
  rowIds?: string[];
  getItemInputs: () => any[];
  getInputKey: () => string | null;
  isAtMinItems?: boolean;
  isAtMaxItems?: boolean;
  isDisabled?: boolean;
  emitUpdate?: () => void;
  emitItemAdded?: (payload: { item: any; index: number; duplicated?: boolean }) => void;
  emitItemRemoved?: (payload: { item: any; index: number }) => void;
}

export interface ListActionsResult {
  createNewItem: () => Record<string, any>;
  addItem: () => void;
  removeItem: (index: number) => void;
  duplicateItem: (index: number) => void;
  moveItem: (
    fromIndex: number,
    toIndex: number,
    emitMoved?: (payload: { item: any; fromIndex: number; toIndex: number }) => void
  ) => void;
  clearAll: () => void;
}

/** Item mutation callbacks for the List structure component; they splice/assign on the caller's live `listItems` array. */
export function createListActions(options: ListActionsOptions): ListActionsResult {
  const {
    listItems,
    rowIds,
    getItemInputs,
    getInputKey,
    isAtMinItems,
    isAtMaxItems,
    isDisabled,
    emitUpdate,
    emitItemAdded,
    emitItemRemoved
  } = options;

  const createNewItem = () => {
    const newItem: Record<string, any> = {};

    const inputs = getItemInputs();

    inputs.forEach(inputSchema => {
      if (inputSchema.key && inputSchema.value !== undefined) {
        newItem[inputSchema.key] = inputSchema.value;
      }
    });

    return newItem;
  };

  const addItem = () => {
    if (isAtMaxItems || isDisabled) {
      return;
    }

    const newItem = createNewItem();

    listItems.push(newItem);
    rowIds && rowIds.push(nextRowId());

    emitUpdate && emitUpdate();
    emitItemAdded &&
      emitItemAdded({
        item: newItem,
        index: listItems.length - 1
      });
  };

  const removeItem = (index: number) => {
    if (isAtMinItems || isDisabled) {
      return;
    }

    const removedItem = listItems[index];

    listItems.splice(index, 1);
    rowIds && rowIds.splice(index, 1);

    emitUpdate && emitUpdate();
    emitItemRemoved &&
      emitItemRemoved({
        item: removedItem,
        index
      });
  };

  const duplicateItem = (index: number) => {
    if (isAtMaxItems || isDisabled) {
      return;
    }

    const originalItem = listItems[index];
    const duplicatedItem = withoutRowKey(JSON.parse(JSON.stringify(originalItem)));

    listItems.splice(index + 1, 0, duplicatedItem);
    rowIds && rowIds.splice(index + 1, 0, nextRowId());

    emitUpdate && emitUpdate();
    emitItemAdded &&
      emitItemAdded({
        item: duplicatedItem,
        index: index + 1,
        duplicated: true
      });
  };

  const moveItem = (
    fromIndex: number,
    toIndex: number,
    emitMoved?: (payload: { item: any; fromIndex: number; toIndex: number }) => void
  ) => {
    if (isDisabled) {
      return;
    }

    const item = listItems.splice(fromIndex, 1)[0];

    listItems.splice(toIndex, 0, item);

    if (rowIds) {
      const id = rowIds.splice(fromIndex, 1)[0];

      rowIds.splice(toIndex, 0, id);
    }

    emitUpdate && emitUpdate();
    emitMoved && emitMoved({ item, fromIndex, toIndex });
  };

  const clearAll = () => {
    if (isDisabled) {
      return;
    }

    const removedItems = [...listItems];

    listItems.splice(0, listItems.length);
    rowIds && rowIds.splice(0, rowIds.length);

    emitUpdate && emitUpdate();
    removedItems.forEach((item, index) => {
      emitItemRemoved && emitItemRemoved({ item, index });
    });
  };

  return {
    createNewItem,
    addItem,
    removeItem,
    duplicateItem,
    moveItem,
    clearAll
  };
}

export default createListActions;
