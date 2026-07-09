import type { InputMeta } from '../../../core/meta/types';

const TabsMeta: InputMeta = {
  type: 'tabs',
  title: 'Tabs',
  isStructure: true,
  attributes: [
    { name: 'variant', type: 'enum', default: 'tabs', enum: ['tabs','pills'] },
    { name: 'justify', type: 'boolean', default: false },
    { name: 'fill', type: 'boolean', default: false },
    { name: 'lazyLoad', type: 'boolean', default: true },
    { name: 'fade', type: 'boolean', default: true },
    { name: 'allowAddTab', type: 'boolean', default: false },
    { name: 'maxTabs', type: 'number', default: 10 },
    { name: 'contentClass', type: 'string' }
  ]
};

export default TabsMeta;
