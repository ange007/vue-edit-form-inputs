import type { InputMeta } from '../../../core/meta/types';

const SectionMeta: InputMeta = {
  type: 'section',
  title: 'Section',
  isStructure: true,
  attributes: [
    { name: 'label', type: 'string' },
    { name: 'collapsible', type: 'boolean', default: false },
    { name: 'collapsed', type: 'boolean', default: false }
  ]
};

export default SectionMeta;
