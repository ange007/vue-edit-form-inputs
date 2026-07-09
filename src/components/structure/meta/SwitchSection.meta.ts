import type { InputMeta } from '../../../core/meta/types';

const SwitchSectionMeta: InputMeta = {
  type: 'switch-section',
  title: 'Switch Section',
  isStructure: true,
  attributes: [
    { name: 'label', type: 'string' },
    { name: 'switchKey', type: 'string', description: 'Data key that controls section on/off' },
    { name: 'defaultOn', type: 'boolean', default: false }
  ]
};

export default SwitchSectionMeta;
