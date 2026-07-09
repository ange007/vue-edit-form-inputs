import type { InputMeta } from '../../../core/meta/types';

const ListMeta: InputMeta = {
  type: 'list',
  title: 'List',
  isStructure: true,
  attributes: [
    { name: 'allowAdd', type: 'boolean', default: true },
    { name: 'allowRemove', type: 'boolean', default: true },
    { name: 'allowReorder', type: 'boolean', default: true },
    { name: 'allowSort', type: 'boolean', default: true },
    { name: 'allowDuplicate', type: 'boolean', default: true },
    { name: 'allowClearAll', type: 'boolean', default: true },
    { name: 'showItemHeaders', type: 'boolean', default: true },
    { name: 'showItemCount', type: 'boolean', default: true },
    { name: 'showListInfo', type: 'boolean', default: true },
    { name: 'minItems', type: 'number', default: 0 },
    { name: 'maxItems', type: 'number' },
    { name: 'itemLabelTemplate', type: 'string', default: 'Item {index}' },
    { name: 'addButtonText', type: 'string', default: 'Add Item' },
    { name: 'emptyText', type: 'string', default: 'No items yet. Click to add the first item.' }
  ]
};

export default ListMeta;
