// Namespace import (not default): under `moduleResolution: "bundler"`, Vue 2's CJS module
// doesn't satisfy TS's stricter default-export check, but `Vue.Component` (used below as a
// TYPE reference into Vue2's declared namespace) works fine via namespace import either way.
import type * as Vue from 'vue';
import { DeepLevel, InputKey, InputValue, ValidationRule, ComponentOptions } from './index';
import type { InputPlugin, PluginRegistry } from '../core/PluginRegistry';

export interface UIAdapter {
  name: string;
  description: string;
  version: string;
  components: {
    text?: Vue.Component;
    number?: Vue.Component;
    email?: Vue.Component;
    password?: Vue.Component;
    textarea?: Vue.Component;
    select?: Vue.Component;
    radio?: Vue.Component;
    checkbox?: Vue.Component;
    time?: Vue.Component;
    date?: Vue.Component;
    'rich-text'?: Vue.Component;
    map?: Vue.Component;
    autocomplete?: Vue.Component;
    tags?: Vue.Component;
  };
}

// Main form schema interface — supports both legacy and new structure formats
export interface TBaseFormInputSchema {
  type?: string  // Optional for backward compatibility
  identifier?: string  // Old format support
  key?: InputKey
  label?: string | Record<string, string>
  placeholder?: string | Record<string, string>
  value?: InputValue
  default?: InputValue
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  hidden?: boolean

  // Backward compatibility: support both old and new formats
  // Old format
  inputs?: TBaseFormInputSchema[]  // Old structure format
  rules?: string[]  // Old validation format
  options?: Record<string, InputValue> | Array<{
    value: InputValue
    label: string | Record<string, string>
    disabled?: boolean
  }>

  // New format (preferred)
  structure?: TBaseFormInputSchema[]  // New structure format
  validation?: ValidationRule[]  // New validation format

  // Styling and classes
  class?: string | string[]
  style?: Record<string, string | number>

  // HTML attributes
  attributes?: Record<string, string | number | boolean>

  // Structural properties (new)
  columns?: TBaseFormInputSchema[][]
  // Column width shorthand, read via InputFactory.getOption('size', …) backward-compat
  // fallback (checks `options.size` first, then this direct-on-schema value). Some
  // structural schemas (e.g. Panel) use a named-size string ('small'/'medium'/'large').
  size?: number | string | Record<string, number>
  tabs?: Array<{
    key: string
    label: string | Record<string, string>
    structure: TBaseFormInputSchema[]
  }>
  // List structure: nested item template. For select-like inputs (select/combobox/
  // select-search/radio/checkbox-group/button-toggle-group/tags), also accepts the
  // legacy object-map form `{value: label}` — SchemaParser.normalizeSchema() converts
  // it to the array form at parse time (see selectTypes normalization).
  items?: TBaseFormInputSchema | TBaseFormInputSchema[] | Record<string, string>

  // Conditional rendering
  condition?:
    | {
        field: string
        operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater' | 'less'
        value: InputValue
      }
    | {
        show?: string | (() => boolean) | boolean
        hide?: string | (() => boolean) | boolean
      }

  // Metadata
  meta?: Record<string, unknown>
}

// Input interface
export interface IBaseEditFormInput {
  // Core properties
  getType(): string
  getKey(): InputKey
  getLabel(): string
  getPlaceholder(): string
  getValue(): InputValue
  getDefault(): InputValue

  // Input state
  isRequired(): boolean
  isDisabled(): boolean
  isReadonly(): boolean
  isHidden(): boolean
  isFlatten(): boolean

  // Options
  getOptions(): Array<{ value: InputValue; label: string; disabled?: boolean }>
  hasOptions(): boolean

  // Validation
  getValidationRules(): ValidationRule[]
  validate(value: InputValue): { valid: boolean; errors: string[] }

  // Structure
  getStructure(): IBaseEditFormInput[]
  hasStructure(): boolean
  getColumns(): IBaseEditFormInput[][]
  hasColumns(): boolean
  getTabs(): Array<{ key: string; label: string; structure: IBaseEditFormInput[] }>
  hasTabs(): boolean

  // Conditions
  getCondition(): TBaseFormInputSchema['condition'] | undefined
  hasCondition(): boolean
  checkCondition(data: Record<string, InputValue>): boolean

  // Utilities
  toObject(): TBaseFormInputSchema
  clone(): IBaseEditFormInput

  // Styling
  getClass(): string | string[]
  getStyle(): Record<string, string | number>
  getAttributes(): Record<string, string | number | boolean>

  // Metadata
  getMeta(): Record<string, unknown>
  setMeta(key: string, value: unknown): void

  // Vue component
  getComponent(): Promise<Record<string, unknown>> | string | Record<string, unknown>

  // UI Adapter
  applyUIAdapter?(adapter: UIAdapter): void

  // Structure methods
  isStructure(): boolean
}

// Input options interface
export interface IEditFormInputOptions extends ComponentOptions {
  // Input-specific options
  showLabel?: boolean
  showPlaceholder?: boolean
  showValidation?: boolean
  showDescription?: boolean

  // Formatting
  dateFormat?: string
  numberFormat?: {
    decimals?: number
    separator?: string
    delimiter?: string
  }

  // Files
  fileTypes?: string[]
  maxFileSize?: number
  multiple?: boolean

  // Text fields
  minLength?: number
  maxLength?: number
  rows?: number

  // Numeric fields
  min?: number
  max?: number
  step?: number
}

// Structure component interface
export interface IBaseStructureComponent {
  // Core properties
  getType(): string
  getDeepLevel(): DeepLevel
  getInputs(): IBaseEditFormInput[]
  getData(): Record<string, InputValue>

  // Data management methods
  updateData(data: Record<string, InputValue>): void
  readInputs(): Promise<void>
  validateInputs(): { valid: boolean; errors: Record<string, string[]> }
  resetInputs(): void

  // Component state
  isLoading(): boolean
  isInitializing(): boolean
  isMounting(): boolean

  // Events
  onInput(value: InputValue, input: IBaseEditFormInput, index?: number): void
  onInputBase(data: Record<string, InputValue>, input: IBaseEditFormInput, index?: number): void

  // Utilities
  getInputKey(input: IBaseEditFormInput, index?: number): InputKey
  updateOldData(): void
}

// Form builder interface
export interface IEditFormInputsBuilder {
  // Configuration
  setLanguage(language: string, isMultiLang?: boolean): IEditFormInputsBuilder
  setOptions(options: ComponentOptions): IEditFormInputsBuilder
  setUIAdapter(adapter: UIAdapter): IEditFormInputsBuilder

  // Building
  buildFromSchema(schema: TBaseFormInputSchema[]): IBaseEditFormInput[]
  buildInput(schema: TBaseFormInputSchema): IBaseEditFormInput

  // Validation
  validateSchema(schema: TBaseFormInputSchema[]): { valid: boolean; errors: string[] }

  // Utilities
  clone(): IEditFormInputsBuilder
  reset(): IEditFormInputsBuilder
}

// Schema/input builder interfaces (used across builders)
export interface IInputBuilder {
  setKey(key: InputKey): IInputBuilder
  setLabel(label: string): IInputBuilder
  setValue(value: InputValue): IInputBuilder
  setRules(rules: any[]): IInputBuilder
  setOptions(options: any): IInputBuilder
  setValidation(rules: any[]): IInputBuilder
  toSchema(): TBaseFormInputSchema
}

export interface ISchemaBuilder {
  addInput(input: TBaseFormInputSchema | IInputBuilder): ISchemaBuilder
  addInputs(inputs: Array<TBaseFormInputSchema | IInputBuilder>): ISchemaBuilder
  build(): TBaseFormInputSchema[]
}

// Input factory interface
export interface IInputFactory {
  // Input type registration
  registerInputType(type: string, component: Record<string, unknown>): void
  unregisterInputType(type: string): void
  hasInputType(type: string): boolean
  getInputTypes(): string[]

  // Input creation
  createInput(schema: TBaseFormInputSchema): IBaseEditFormInput
  createInputComponent(type: string, props: Record<string, unknown>): Record<string, unknown>

  // Validation
  validateInputType(type: string): boolean
}

// Validation engine interface
export interface IValidationEngine {
  // Rule registration
  registerRule(name: string, validator: (value: InputValue, params?: Array<string | number | boolean | null | undefined>) => boolean, message?: string): void
  unregisterRule(name: string): void
  hasRule(name: string): boolean
  getRules(): string[]

  // Validation
  validateValue(value: InputValue, rules: ValidationRule[]): Promise<{ valid: boolean; errors: string[] }>
  validateInput(input: IBaseEditFormInput, value: InputValue): Promise<{ valid: boolean; errors: string[] }>
  validateForm(inputs: IBaseEditFormInput[], data: Record<string, InputValue>): Promise<{ valid: boolean; errors: Record<string, string[]> }>

  // Messages
  setMessage(rule: string, message: string): void
  getMessage(rule: string, params?: Array<string | number | boolean | null | undefined>): string
}

// State store interface
export interface IFormStore {
  // State
  state: {
    data: Record<string, InputValue>
    inputs: IBaseEditFormInput[]
    isLoading: boolean
    errors: Record<string, string[]>
  }

  // Mutations
  setData(data: Record<string, InputValue>): void
  updateData(key: string, value: InputValue): void
  setInputs(inputs: IBaseEditFormInput[]): void
  setLoading(loading: boolean): void
  setErrors(errors: Record<string, string[]>): void

  // Getters
  getData(): Record<string, InputValue>
  getInputs(): IBaseEditFormInput[]
  isLoading(): boolean
  getErrors(): Record<string, string[]>

  // Actions
  validateForm(): Promise<{ valid: boolean; errors: Record<string, string[]> }>
  resetForm(): void

  // Subscriptions
  subscribe(callback: (state: IFormStore['state']) => void): () => void
}

export type IPluginRegistry = PluginRegistry
export type IInputPlugin = InputPlugin
