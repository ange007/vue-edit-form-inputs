import type { InputMeta } from '../../../core/meta/types';

const ColumnsMeta: InputMeta = {
  type: 'columns',
  title: 'Columns',
  isStructure: true,
  attributes: [
    { name: 'gap', type: 'number', description: 'Gap between columns (px)' }
  ]
};

export default ColumnsMeta;
