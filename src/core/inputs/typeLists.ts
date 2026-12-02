import type { InputType } from '../../types/input-types';
import type { StructureType } from '../../types/structure-types';

/** Basic (leaf) input types registered by default. */
export const BASIC_INPUT_TYPES: InputType[] = [
  'text',
  'number',
  'email',
  'password',
  'url',
  'tel',
  'search',
  'textarea',
  'select',
  'checkbox',
  'radio',
  'date',
  'time',
  'file',
  'image',
  'range',
  'color',
  'hidden',
  'editor',
  'map',
  'code',
  'checkbox-group',
  'spin-number',
  'button',
  'tags',
  'rich-text',
  'switch',
  // PHP date types: date-time (DateTimeInput), date-range (DateRangeInput)
  'date-time',
  'date-range',
  // HTML date families: datetime is the date-time alias, month/week/datetime-local are native controls
  'datetime',
  'datetime-local',
  'month',
  'week',
  'button-toggle-group',
  'select-search',
  'combobox',
  // Plugin-only aliases (CustomImageUploader plugin overrides — fallback to ImageInput)
  'image-uploader',
  'color-palette',
  'gradient',
  // A field drawn by the component of its schema (`component`)
  'custom'
];

/** Structure (container) types registered by default; the default input also treats these as structures. */
export const STRUCTURE_TYPES: StructureType[] = [
  'tabs',
  'tab',
  'columns',
  'column',
  'list',
  'compact-list',
  'accordion',
  'accordion-section',
  'section',
  'switch-section',
  'multilang-section'
];
