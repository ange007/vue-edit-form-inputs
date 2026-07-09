/**
 * Central re-export point for all structure component metadata
 *
 * Metadata files are now located in each component's directory:
 * - List/meta.ts
 * - Tabs/meta.ts
 * - Section/meta.ts
 * - MultiLangSection/meta.ts
 *
 * Legacy components still use centralized meta files here:
 * - Columns.meta.ts (not yet modularized)
 * - Column.meta.ts
 * - Tab.meta.ts
 * - SwitchSection.meta.ts
 */

// Re-export modularized component metadata from their directories
export { default as ListMeta } from '../List/meta';
export { default as TabsMeta } from '../Tabs/meta';
export { default as SectionMeta } from '../Section/meta';
export { default as MultiLangSectionMeta } from '../MultiLangSection/meta';

// Export legacy centralized metadata
export { default as ColumnsMeta } from './Columns.meta';
export { default as ColumnMeta } from './Column.meta';
export { default as TabMeta } from './Tab.meta';
export { default as SwitchSectionMeta } from './SwitchSection.meta';

// Map of all structure metadata by type
export const STRUCTURE_META_MAP = {
  // Modularized components
  'list': () => import('../List/meta'),
  'tabs': () => import('../Tabs/meta'),
  'section': () => import('../Section/meta'),
  'multilang-section': () => import('../MultiLangSection/meta'),

  // Legacy components
  'columns': () => import('./Columns.meta'),
  'column': () => import('./Column.meta'),
  'tab': () => import('./Tab.meta'),
  'switch-section': () => import('./SwitchSection.meta')
};

/**
 * Get metadata for a specific structure type
 * @param type - The structure type (e.g., 'list', 'tabs', 'section')
 * @returns Promise resolving to the metadata or null if not found
 */
export function getStructureMeta(type: string) {
  const loader = STRUCTURE_META_MAP[type as keyof typeof STRUCTURE_META_MAP];

  return loader ? loader() : null;
}
