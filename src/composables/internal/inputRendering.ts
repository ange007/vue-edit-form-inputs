import type { PluginRegistry } from '../../core/PluginRegistry';

const STRUCTURE_TYPES = new Set([
  'tabs', 'tab', 'columns', 'column', 'list', 'compact-list', 'section',
  'switch-section', 'card', 'group', 'accordion', 'accordion-section',
  'stepper', 'grid', 'panel', 'multilang-section'
]);

const COMPONENT_MAP: Record<string, string> = {
  'text': 'TextInput',
  'textarea': 'TextareaInput',
  'email': 'TextInput',
  'password': 'TextInput',
  'search': 'TextInput',
  'tel': 'TextInput',
  'url': 'TextInput',
  'number': 'NumberInput',
  'select': 'SelectInput',
  'checkbox': 'CheckboxInput',
  'radio': 'RadioInput',
  'range': 'RangeInput',
  'date': 'DateInput',
  // FlatPickrPlugin overrides via pluginRegistry when registered.
  'date-time': 'DateTimeInput',
  'date-range': 'DateRangeInput',
  'time': 'TimeInput',
  'file': 'FileInput',
  'tags': 'TagsInput',
  'rich-text': 'RichTextInput',
  'color': 'ColorInput',
  'color-palette': 'ColorPaletteInput',
  'gradient': 'GradientInput',
  'switch': 'SwitchInput',
  'button': 'ButtonInput',
  'map': 'MapInput',
  'image': 'ImageInput',
  'image-uploader': 'ImageInput',
  'code': 'CodeInput',
  'editor': 'EditorInput',
  'checkbox-group': 'CheckboxGroupInput',
  'spin-number': 'SpinNumberInput',
  'button-toggle-group': 'ButtonToggleGroupInput',
  'combobox': 'ComboboxInput',
  'accordion': 'Accordion',
  'accordion-section': 'Accordion',
  'section': 'Section',
  'columns': 'Columns',
  'column': 'Columns',
  'tabs': 'Tabs',
  'tab': 'Tabs',
  'list': 'List',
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
  // Plugin registry takes priority over built-in components.
  // Uses the scoped registry resolved at composable init so host overrides
  // (e.g. page-builder image picker) win over global plugins.
  const pluginComponent = scopedRegistry.get(type);

  if (pluginComponent) {
    return pluginComponent;
  }

  return COMPONENT_MAP[type] || type;
}

// Adapter key convention (matches each input's `availableAdapters` map):
// 'native' | 'bootstrap' (bootstrap-vue v2) | 'bootstrap3' (bootstrap-vue-next / v3) |
// 'vuetify' (Vuetify 2) | 'vuetify3' (Vuetify 3) | 'tailwind'.
// Version suffix ('3'/'-vue3'/'-next') is preserved, NOT collapsed — a host on
// bootstrap-vue-next selecting 'bootstrap3' must get bootstrap-vue-next markup, not
// silently fall back to bootstrap-vue v2 markup.
export function getAdapterName(adapter: string | undefined): string {
  if (!adapter) {
    adapter = 'bootstrap';
  }

  if (typeof adapter !== 'string') {
    return 'native';
  }

  const isV3 = /3|next/i.test(adapter);

  if (adapter.includes('bootstrap')) {
    return isV3 ? 'bootstrap3' : 'bootstrap';
  }

  if (adapter.includes('vuetify')) {
    return isV3 ? 'vuetify3' : 'vuetify';
  }

  if (adapter.includes('tailwind')) {
    return 'tailwind';
  }

  if (adapter.includes('native')) {
    return 'native';
  }

  return 'native';
}

export function getInputKey(input: any, index: number, withId?: boolean): string {
  const key = input && input.getKey ? input.getKey() : 'input_' + index;

  return withId ? 'input_' + key + '_' + index : key;
}
