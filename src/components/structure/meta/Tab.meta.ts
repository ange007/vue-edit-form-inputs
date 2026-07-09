import type { InputMeta } from '../../../core/meta/types';

const TabMeta: InputMeta = {
  type: 'tab',
  title: 'Tab',
  isStructure: true,
  attributes: [
    { name: 'label', type: 'string' },
    { name: 'key', type: 'string' },
    { name: 'icon', type: 'string' },
    { name: 'disabled', type: 'boolean', default: false }
  ]
};

export default TabMeta;
