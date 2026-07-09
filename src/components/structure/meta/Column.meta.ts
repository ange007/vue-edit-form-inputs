import type { InputMeta } from '../../../core/meta/types';

const ColumnMeta: InputMeta = {
  type: 'column',
  title: 'Column',
  isStructure: true,
  attributes: [
    { name: 'size', type: 'string', description: 'Column size (number | object per breakpoint | string like md-6)' }
  ]
};

export default ColumnMeta;
