import { TBaseFormInputSchema, ChoiceOption, IEditFormInputOptions } from './interfaces';
import { InputValue } from './index';

export type InputType =
  | 'text'
  | 'number'
  | 'email'
  | 'password'
  | 'url'
  | 'tel'
  | 'search'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'date'
  | 'datetime'
  | 'datetime-local'
  | 'month'
  | 'week'
  | 'time'
  | 'file'
  | 'image'
  | 'range'
  | 'color'
  | 'color-palette'
  | 'gradient'
  | 'hidden'
  | 'custom'
  | 'editor'
  | 'map'
  | 'code'
  | 'checkbox-group'
  | 'spin-number'
  | 'button'
  | 'switch'
  | 'tags'
  | 'rich-text'
  | 'date-time'
  | 'date-range'
  | 'button-toggle-group'
  | 'combobox'
  | 'image-uploader'
  | 'select-search'
  | 'compact-list';

// These interfaces ARE the schema contract. Every key a type below declares is honoured at runtime:
// a key listed in `SCHEMA_TYPE_KEYS` (src/schema/contract.ts) reaches the input component as a prop
// (`normalizeFieldSchema` moves it into `options`), a key of `TBaseFormInputSchema` is read by the
// form itself. tests/vitest/unit/schema-contract/contract-ratchet.spec.ts walks these interfaces with
// the TypeScript compiler and fails when a key has no runtime owner, so the two cannot drift apart.
// A key that no component implements does not belong here.

export interface TextInputSchema extends TBaseFormInputSchema {
  type: 'text' | 'email' | 'password' | 'url' | 'tel' | 'search';
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  autocomplete?: string;
  mask?: string;
  trim?: boolean;
}

export interface TextareaInputSchema extends TBaseFormInputSchema {
  type: 'textarea';
  rows?: number;
  maxRows?: number;
  noResize?: boolean;
  autoGrow?: boolean;
  maxLength?: number;
  showCounter?: boolean;
}

export interface NumberInputSchema extends TBaseFormInputSchema {
  type: 'number';
  min?: number;
  max?: number;
  step?: number | string;
  precision?: number;
  locale?: string;
  currencyPrefix?: string;
  currencySuffix?: string;
}

export interface SpinNumberInputSchema extends TBaseFormInputSchema {
  type: 'spin-number';
  min?: number;
  max?: number;
  step?: number | string;
  precision?: number;
}

export interface RangeInputSchema extends TBaseFormInputSchema {
  type: 'range';
  min?: number | string;
  max?: number | string;
  step?: number | string;
}

// The choices are `items`; `options: [...]` as an array is the same list under its other name (the
// normalizer reads it as `items`). `options` as an object is the component's setting bag.
export interface SelectInputSchema extends Omit<TBaseFormInputSchema, 'items' | 'options'> {
  type: 'select' | 'combobox' | 'select-search';
  items?: ChoiceOption[] | Record<string, string>;
  options?: ChoiceOption[] | Record<string, any>;
  multiple?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  noOptionsText?: string;
  searchUrl?: string;
  searchParams?: Record<string, any>;
  dataUrls?: Record<string, string>;
  /** Remote options: url or fetch, and how the response becomes options (extract, value, text). */
  optionsSource?: import('../utils/optionsSource').OptionsSource;
  debounceDelay?: number;
  locale?: string;
  /** select-search: several values (the same as `multiple`). */
  multi?: boolean;
}

export interface CheckboxInputSchema extends Omit<TBaseFormInputSchema, 'items' | 'options'> {
  type: 'checkbox';
  /** Choices of a checkbox group; without them the field is one checkbox. */
  items?: ChoiceOption[] | Record<string, string>;
  options?: ChoiceOption[] | Record<string, any>;
  inline?: boolean;
  isSwitch?: boolean;
  buttonStyle?: boolean;
  buttonVariant?: string;
  indeterminate?: boolean;
}

export interface CheckboxGroupInputSchema extends Omit<TBaseFormInputSchema, 'items' | 'options'> {
  type: 'checkbox-group';
  items?: ChoiceOption[] | Record<string, string>;
  options?: ChoiceOption[] | Record<string, any>;
  inline?: boolean;
  checkAll?: boolean;
  locale?: string;
}

export interface RadioInputSchema extends Omit<TBaseFormInputSchema, 'items' | 'options'> {
  type: 'radio';
  items?: ChoiceOption[] | Record<string, string>;
  options?: ChoiceOption[] | Record<string, any>;
}

export interface ButtonInputSchema extends TBaseFormInputSchema {
  type: 'button';
  /** The caption of the button; the field's `label` when empty. A click sets the model value to `true`. */
  text?: string;
}

export interface ButtonToggleGroupInputSchema extends Omit<TBaseFormInputSchema, 'items' | 'options'> {
  type: 'button-toggle-group';
  items?: ChoiceOption[] | Record<string, string>;
  options?: ChoiceOption[] | Record<string, any>;
  multiple?: boolean;
  vertical?: boolean;
  variant?: string;
  shape?: string;
}

export interface TagsInputSchema extends Omit<TBaseFormInputSchema, 'items' | 'options'> {
  type: 'tags';
  items?: ChoiceOption[] | Record<string, string>;
  options?: ChoiceOption[] | Record<string, any>;
}

export interface DateInputSchema extends TBaseFormInputSchema {
  type: 'date' | 'month' | 'week';
  range?: boolean;
  min?: string;
  max?: string;
  locale?: string;
  clearable?: boolean;
}

export interface DateTimeInputSchema extends TBaseFormInputSchema {
  type: 'date-time' | 'datetime' | 'datetime-local';
  min?: string;
  max?: string;
}

export interface TimeInputSchema extends TBaseFormInputSchema {
  type: 'time';
  min?: string;
  max?: string;
  step?: number | string;
  locale?: string;
}

export interface FileInputSchema extends TBaseFormInputSchema {
  type: 'file';
  multiple?: boolean;
  /** The `accept` attribute: `'image/*,.pdf'`. */
  accept?: string;
  /** 'raw' (default): the model holds the File. 'upload': uploaded on select, the model holds the url. */
  mode?: 'raw' | 'upload';
  uploadUrl?: string;
  uploadData?: Record<string, any>;
  uploadHeaders?: Record<string, string>;
}

export interface ImageInputSchema extends TBaseFormInputSchema {
  type: 'image' | 'image-uploader';
  mode?: 'url' | 'upload' | 'both';
  accept?: string;
  uploadUrl?: string;
  uploadData?: Record<string, any>;
  uploadHeaders?: Record<string, string>;
  multiple?: boolean;
  maxSize?: number;
  locale?: string;
}

export interface ColorInputSchema extends TBaseFormInputSchema {
  type: 'color';
}

export interface ColorPaletteInputSchema extends TBaseFormInputSchema {
  type: 'color-palette';
  palette?: string[];
  useThemeColors?: boolean;
  themeLabel?: string;
  customLabel?: string;
  themeTokens?: Array<Record<string, any>>;
  showCustom?: boolean;
}

export interface HiddenInputSchema extends TBaseFormInputSchema {
  type: 'hidden';
  value: InputValue;
}

// Custom input types: the field is drawn by `component`, a Vue component object, or the name of one
// the form got in its `components` prop. It gets the field contract as props (`modelValue`, `id`,
// `label`, `placeholder`, `disabled`, `readonly`, `required`, `errorMessage`, `errorId`, ...) and
// reports a change with `update:modelValue`. `props` are passed to it as props, `events` as listeners.
export interface CustomInputSchema extends Omit<TBaseFormInputSchema, 'props'> {
  type: 'custom';
  component: string | Record<string, any>;
  props?: Record<string, any>;
  events?: Record<string, (...args: any[]) => void>;
}

export type AnyInputSchema =
  | TextInputSchema
  | TextareaInputSchema
  | NumberInputSchema
  | SpinNumberInputSchema
  | RangeInputSchema
  | SelectInputSchema
  | CheckboxInputSchema
  | CheckboxGroupInputSchema
  | RadioInputSchema
  | ButtonInputSchema
  | ButtonToggleGroupInputSchema
  | TagsInputSchema
  | DateInputSchema
  | DateTimeInputSchema
  | TimeInputSchema
  | FileInputSchema
  | ImageInputSchema
  | ColorInputSchema
  | ColorPaletteInputSchema
  | HiddenInputSchema
  | CustomInputSchema;

export interface TextInputOptions extends IEditFormInputOptions {
  showCharacterCount?: boolean;
  autoResize?: boolean;
  spellcheck?: boolean;
}

export interface NumberInputOptions extends IEditFormInputOptions {
  showSpinButtons?: boolean;
  allowNegative?: boolean;
  thousandsSeparator?: string;
  decimalSeparator?: string;
}

export interface SelectInputOptions extends IEditFormInputOptions {
  maxOptions?: number;
  noOptionsText?: string;
  loadingText?: string;
  searchPlaceholder?: string;
}

export interface DateInputOptions extends IEditFormInputOptions {
  showCalendar?: boolean;
  showTime?: boolean;
  use24Hour?: boolean;
  shortcuts?: Array<{
    label: string;
    value: Date | (() => Date);
  }>;
}

export interface FileInputOptions extends IEditFormInputOptions {
  showProgress?: boolean;
  showPreview?: boolean;
  allowedTypes?: string[];
  dragAndDrop?: boolean;
}

export interface InputValidationRules {
  text?: {
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    alphaNum?: boolean;
    alpha?: boolean;
    numeric?: boolean;
  };
  number?: {
    min?: number;
    max?: number;
    integer?: boolean;
    positive?: boolean;
    negative?: boolean;
  };
  email?: {
    domains?: string[];
    blacklist?: string[];
  };
  date?: {
    min?: Date;
    max?: Date;
    format?: string;
  };
  file?: {
    maxSize?: number;
    types?: string[];
    dimensions?: {
      minWidth?: number;
      maxWidth?: number;
      minHeight?: number;
      maxHeight?: number;
    };
  };
}

export interface InputFormatters {
  text?: (value: string) => string;
  number?: (value: number) => string;
  date?: (value: Date) => string;
  currency?: (value: number, currency?: string) => string;
  percentage?: (value: number) => string;
  phone?: (value: string) => string;
  mask?: (value: string, mask: string) => string;
}

export interface InputTransformers {
  input?: (value: any) => any;
  output?: (value: any) => any;
  display?: (value: any) => string;
}
