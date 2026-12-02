import { pluginRegistry } from '../../core/PluginRegistry';
import HiddenInput from './hidden/index.vue';

if (!pluginRegistry.has('hidden')) {
  pluginRegistry.register({
    name: 'HiddenInput',
    type: 'hidden',
    component: HiddenInput,
    kind: 'input'
  });
}

export { default as TextInput } from './text/index.vue';
export { default as SelectInput } from './select/index.vue';
export { default as CheckboxInput } from './checkbox/index.vue';
export { default as RadioInput } from './radio/index.vue';
export { default as TextareaInput } from './textarea/index.vue';
export { default as RangeInput } from './range/index.vue';
export { default as NumberInput } from './number/index.vue';
export { default as DateInput } from './date/index.vue';
export { default as TimeInput } from './time/index.vue';
export { default as FileInput } from './file/index.vue';
export { default as HiddenInput } from './hidden/index.vue';

export { default as TagsInput } from './tags/index.vue';
export { default as RichTextInput } from './rich-text/index.vue';
export { default as ColorInput } from './color/index.vue';
export { default as ColorPaletteInput } from './color-palette/index.vue';
export { default as GradientInput } from './gradient/index.vue';
export { default as SwitchInput } from './switch/index.vue';

export { default as ButtonInput } from './button/index.vue';
export { default as MapInput } from './map/index.vue';
export { default as ImageInput } from './image/index.vue';
export { default as CodeInput } from './code/index.vue';
export { default as EditorInput } from './editor/index.vue';
export { default as CheckboxGroupInput } from './checkbox-group/index.vue';
export { default as SpinNumberInput } from './spin-number/index.vue';
export { default as ButtonToggleGroupInput } from './button-toggle-group/index.vue';
export { default as DateTimeInput } from './date-time/index.vue';
export { default as DateRangeInput } from './date-range/index.vue';
export { default as ComboboxInput } from './select-search/index.vue';
/** @deprecated Use ComboboxInput */
export { default as SelectSearchInput } from './select-search/index.vue';

export const INPUT_TYPES = {
  text: 'TextInput',
  password: 'TextInput',
  email: 'TextInput',
  search: 'TextInput',
  tel: 'TextInput',
  url: 'TextInput',
  number: 'NumberInput',
  select: 'SelectInput',
  checkbox: 'CheckboxInput',
  radio: 'RadioInput',
  textarea: 'TextareaInput',
  range: 'RangeInput',
  date: 'DateInput',
  time: 'TimeInput',
  file: 'FileInput',
  hidden: 'HiddenInput',
  tags: 'TagsInput',
  'rich-text': 'RichTextInput',
  color: 'ColorInput',
  'color-palette': 'ColorPaletteInput',
  gradient: 'GradientInput',
  switch: 'SwitchInput',
  button: 'ButtonInput',
  map: 'MapInput',
  image: 'ImageInput',
  code: 'CodeInput',
  editor: 'EditorInput',
  'checkbox-group': 'CheckboxGroupInput',
  'spin-number': 'SpinNumberInput',
  'button-toggle-group': 'ButtonToggleGroupInput',
  'date-time': 'DateTimeInput',
  'date-range': 'DateRangeInput',
  combobox: 'ComboboxInput'
} as const;

// Type for runtime input registry keys.
export type InputComponentMap = keyof typeof INPUT_TYPES;
/** @deprecated Use `InputComponentMap` for the registry-key type, or `InputType` from '../../types/input-types' for the canonical union. */
export type InputType = InputComponentMap;

// Re-export common types and interfaces
export type { SelectOption } from './select/types';
