import { TBaseFormInputSchema, IEditFormInputOptions } from './interfaces';
import { InputValue } from './index';

// Base input types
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
  | 'compact-list'

// Text input types
export interface TextInputSchema extends TBaseFormInputSchema {
  type: 'text' | 'email' | 'password' | 'url' | 'tel' | 'search'
  minLength?: number
  maxLength?: number
  pattern?: string
  autocomplete?: string
}

export interface TextareaInputSchema extends TBaseFormInputSchema {
  type: 'textarea'
  rows?: number
  cols?: number
  minLength?: number
  maxLength?: number
  resize?: 'none' | 'both' | 'horizontal' | 'vertical'
}

// Numeric input types
export interface NumberInputSchema extends TBaseFormInputSchema {
  type: 'number'
  min?: number
  max?: number
  step?: number
  decimals?: number
  format?: {
    separator?: string
    delimiter?: string
    prefix?: string
    suffix?: string
  }
}

export interface RangeInputSchema extends TBaseFormInputSchema {
  type: 'range'
  min: number
  max: number
  step?: number
  showValue?: boolean
  showTicks?: boolean
  ticks?: Array<{ value: number; label?: string }>
}

// Selection input types
export interface SelectInputSchema extends TBaseFormInputSchema {
  type: 'select'
  multiple?: boolean
  searchable?: boolean
  clearable?: boolean
  taggable?: boolean
  currentLanguage?: string
  options: Array<{
    value: any
    label: string | Record<string, string>
    disabled?: boolean
    group?: string
  }>
  groups?: Array<{
    label: string
    options: Array<{ value: any; label: string }>
  }>
}

export interface CheckboxInputSchema extends TBaseFormInputSchema {
  type: 'checkbox'
  // For a single checkbox
  checkedValue?: any
  uncheckedValue?: any
  // For a checkbox group
  options?: Array<{
    value: any
    label: string | Record<string, string>
    disabled?: boolean
  }>
  inline?: boolean
  switch?: boolean
}

export interface RadioInputSchema extends TBaseFormInputSchema {
  type: 'radio'
  options: Array<{
    value: any
    label: string | Record<string, string>
    disabled?: boolean
  }>
  inline?: boolean
}

// Date and time input types
export interface DateInputSchema extends TBaseFormInputSchema {
  type: 'date' | 'datetime' | 'time'
  format?: string
  displayFormat?: string
  min?: string | Date
  max?: string | Date
  disabledDates?: Array<string | Date>
  enabledDates?: Array<string | Date>
  locale?: string
  firstDayOfWeek?: number
  showWeekNumbers?: boolean
}

// File input types
export interface FileInputSchema extends TBaseFormInputSchema {
  type: 'file' | 'image'
  mode?: 'url' | 'upload' | 'both'
  accept?: string[]
  multiple?: boolean
  maxSize?: number
  maxFiles?: number
  preview?: boolean
  crop?: boolean
  resize?: {
    width?: number
    height?: number
    quality?: number
  }
  upload?: {
    url: string
    method?: 'POST' | 'PUT'
    headers?: Record<string, string>
    data?: Record<string, any>
  }
}

// Select-search input type
export interface SelectSearchInputSchema extends Omit<TBaseFormInputSchema, 'options'> {
  type: 'select-search'
  options: Array<string | { value: any; text?: string; label?: string }>
  multi?: boolean
}

// Color input types
export interface ColorInputSchema extends TBaseFormInputSchema {
  type: 'color'
  format?: 'hex' | 'rgb' | 'hsl'
  palette?: string[]
  alpha?: boolean
}

// Hidden field types
export interface HiddenInputSchema extends TBaseFormInputSchema {
  type: 'hidden'
  value: InputValue
}

// Custom input types
export interface CustomInputSchema extends TBaseFormInputSchema {
  type: 'custom'
  component: string | any
  props?: Record<string, any>
  events?: Record<string, () => void>
}

// Union type for all input schemas
export type AnyInputSchema =
  | TextInputSchema
  | TextareaInputSchema
  | NumberInputSchema
  | RangeInputSchema
  | SelectInputSchema
  | CheckboxInputSchema
  | RadioInputSchema
  | DateInputSchema
  | FileInputSchema
  | ColorInputSchema
  | HiddenInputSchema
  | CustomInputSchema

// Per-input option types
export interface TextInputOptions extends IEditFormInputOptions {
  showCharacterCount?: boolean
  autoResize?: boolean
  spellcheck?: boolean
}

export interface NumberInputOptions extends IEditFormInputOptions {
  showSpinButtons?: boolean
  allowNegative?: boolean
  thousandsSeparator?: string
  decimalSeparator?: string
}

export interface SelectInputOptions extends IEditFormInputOptions {
  maxOptions?: number
  noOptionsText?: string
  loadingText?: string
  searchPlaceholder?: string
}

export interface DateInputOptions extends IEditFormInputOptions {
  showCalendar?: boolean
  showTime?: boolean
  use24Hour?: boolean
  shortcuts?: Array<{
    label: string
    value: Date | (() => Date)
  }>
}

export interface FileInputOptions extends IEditFormInputOptions {
  showProgress?: boolean
  showPreview?: boolean
  allowedTypes?: string[]
  dragAndDrop?: boolean
}

// Per-input validation rule types
export interface InputValidationRules {
  text?: {
    minLength?: number
    maxLength?: number
    pattern?: RegExp
    alphaNum?: boolean
    alpha?: boolean
    numeric?: boolean
  }
  number?: {
    min?: number
    max?: number
    integer?: boolean
    positive?: boolean
    negative?: boolean
  }
  email?: {
    domains?: string[]
    blacklist?: string[]
  }
  date?: {
    min?: Date
    max?: Date
    format?: string
  }
  file?: {
    maxSize?: number
    types?: string[]
    dimensions?: {
      minWidth?: number
      maxWidth?: number
      minHeight?: number
      maxHeight?: number
    }
  }
}

// Value formatting types
export interface InputFormatters {
  text?: (value: string) => string
  number?: (value: number) => string
  date?: (value: Date) => string
  currency?: (value: number, currency?: string) => string
  percentage?: (value: number) => string
  phone?: (value: string) => string
  mask?: (value: string, mask: string) => string
}

// Value transformation types
export interface InputTransformers {
  input?: (value: any) => any
  output?: (value: any) => any
  display?: (value: any) => string
}
