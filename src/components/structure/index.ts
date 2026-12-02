// Export all structure components
export { default as Section } from './Section/index.vue';
export { default as Columns } from './Columns.vue';
export { default as Tabs } from './Tabs/index.vue';
export { default as List } from './List/index.vue';
export { default as MultiLangSection } from './MultiLangSection/index.vue';
export { default as CompactList } from './CompactList/index.vue';
export { default as Accordion } from './Accordion/index.vue';

// Additional structure components
export { default as SwitchSection } from './SwitchSection.vue';

// Structure component map for dynamic loading
export const STRUCTURE_COMPONENTS = {
  section: 'Section',
  columns: 'Columns',
  tabs: 'Tabs',
  list: 'List',
  'multilang-section': 'MultiLangSection',
  'switch-section': 'SwitchSection',
  'compact-list': 'CompactList',
  accordion: 'Accordion',
  'accordion-section': 'Accordion'
};

// Type definitions for structure components
export interface StructureComponentProps {
  modelValue?: any;
  value?: any;
  input: any;
  index?: number;
  deepLevel?: number;
  options?: Record<string, any>;
  requestParams?: Record<string, any>;
}

export interface StructureComponentEmits {
  'update:modelValue': (value: any) => void;
  'update:value': (value: any) => void;
  'update:data': (value: any) => void;
}
