import type { PluginRegistry } from '../../core/PluginRegistry';
import { toAdapterKey } from '../../adapters/components';

const STRUCTURE_TYPES = new Set([
  'tabs',
  'tab',
  'columns',
  'column',
  'list',
  'compact-list',
  'section',
  'switch-section',
  'accordion',
  'accordion-section',
  'multilang-section'
]);

export const COMPONENT_MAP: Record<string, string> = {
  text: 'TextInput',
  textarea: 'TextareaInput',
  email: 'TextInput',
  password: 'TextInput',
  search: 'TextInput',
  tel: 'TextInput',
  url: 'TextInput',
  number: 'NumberInput',
  select: 'SelectInput',
  checkbox: 'CheckboxInput',
  radio: 'RadioInput',
  range: 'RangeInput',
  date: 'DateInput',
  // FlatPickrPlugin overrides via pluginRegistry when registered.
  'date-time': 'DateTimeInput',
  datetime: 'DateTimeInput',
  'datetime-local': 'DateTimeInput',
  month: 'DateInput',
  week: 'DateInput',
  'date-range': 'DateRangeInput',
  time: 'TimeInput',
  file: 'FileInput',
  tags: 'TagsInput',
  'rich-text': 'RichTextInput',
  color: 'ColorInput',
  'color-palette': 'ColorPaletteInput',
  gradient: 'GradientInput',
  switch: 'SwitchInput',
  button: 'ButtonInput',
  map: 'MapInput',
  image: 'ImageInput',
  'image-uploader': 'ImageInput',
  code: 'CodeInput',
  editor: 'EditorInput',
  'checkbox-group': 'CheckboxGroupInput',
  'spin-number': 'SpinNumberInput',
  'button-toggle-group': 'ButtonToggleGroupInput',
  combobox: 'ComboboxInput',
  accordion: 'Accordion',
  'accordion-section': 'Accordion',
  section: 'Section',
  columns: 'Columns',
  column: 'Columns',
  tabs: 'Tabs',
  tab: 'Tabs',
  list: 'List',
  'compact-list': 'CompactList',
  'switch-section': 'SwitchSection',
  'multilang-section': 'MultiLangSection'
};

function readType(input: any): string {
  if (!input) {
    return '';
  }

  if (input.getType) {
    return input.getType();
  }

  return (input.schema && input.schema.type) || input.type || '';
}

export function isStructureInput(input: any): boolean {
  if (!input) {
    return false;
  }

  if (input.isStructure && typeof input.isStructure === 'function') {
    return !!input.isStructure();
  }

  return STRUCTURE_TYPES.has(readType(input));
}

export function getRenderedComponent(input: any, scopedRegistry: PluginRegistry): any {
  if (!input) {
    return 'div';
  }

  const type = readType(input) || 'text';
  // Plugin registry first: it is the scoped registry resolved at composable init, so host overrides win over global plugins.
  const pluginComponent = scopedRegistry.get(type);

  if (pluginComponent) {
    return pluginComponent;
  }

  return COMPONENT_MAP[type] || type;
}

// The adapter key a field looks its component up by ('native', 'bootstrap3', 'vuetify3', 'tailwind', ...): `toAdapterKey()` of the
// adapter-component registry; a field with no adapter name is native.
export function getAdapterName(adapter: string | undefined): string {
  return toAdapterKey(adapter || 'native');
}

/**
 * The key of a field, or (`withId`) its DOM id: `input_<key>_<index>`, plus `__<formUid>` when the form
 * has an instance id (EditFormInputs: two forms on a page, or the rows of a List, never share an id).
 */
export function getInputKey(input: any, index: number, withId?: boolean, formUid?: string): string {
  const key = input && input.getKey ? input.getKey() : 'input_' + index;

  return withId ? 'input_' + key + '_' + index + (formUid ? '__' + formUid : '') : key;
}
