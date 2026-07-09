// Export all types and interfaces
export * from './interfaces';
export * from './input-types';
export * from './structure-types';
export * from './adapter.types';

// Core types for the component
export type DeepLevel = number
export type InputKey = string | number
export type InputValue = string | number | boolean | null | undefined | Record<string, unknown> | InputValue[]

// Validation types
export interface ValidationRule {
  name: string
  params?: Array<string | number | boolean | null | undefined>
  message?: string
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

// Localization types
export interface LocaleMessages {
  [key: string]: string | LocaleMessages
}

export interface I18nConfig {
  locale: string
  fallbackLocale?: string
  messages: Record<string, LocaleMessages>
}

// UI adapter types
export type ComponentType = string | Record<string, unknown>

export interface UIAdapter {
  FormGroup: ComponentType
  FormInput: ComponentType
  FormSelect: ComponentType
  FormTextarea: ComponentType
  FormCheckbox: ComponentType
  FormRadio: ComponentType
  FormFile: ComponentType
  FormRange: ComponentType
  Button: ComponentType
  Spinner: ComponentType
  Card: ComponentType
  Tabs: ComponentType
  TabPane: ComponentType
  Row: ComponentType
  Col: ComponentType
  Alert: ComponentType
}

// Component options types
export interface ComponentOptions {
  isFlatten?: boolean
  isMultiLang?: boolean
  deepLevel?: DeepLevel
  debounceDelay?: number
  validation?: {
    enabled?: boolean
    provider?: string
  }
  ui?: {
    adapter?: string
    theme?: string
  }
}

// Event types
import { Ref } from 'vue';
import { IBaseEditFormInput } from './interfaces';

export interface InputChangeEvent {
  key: InputKey
  value: InputValue
  input: IBaseEditFormInput
  index?: number
}

export interface FormUpdateEvent {
  data: Record<string, InputValue>
  input?: IBaseEditFormInput
  changes?: Record<string, InputValue>
}

// Component state types
export interface ComponentState {
  isLoading: boolean
  isInitializing: boolean
  isMounting: boolean
  isUpdatingData: boolean
  isEmitting: boolean
  isReadingInputs: boolean
}

// Error types
export interface ComponentError {
  code: string
  message: string
  details?: Record<string, unknown>
}

// Utility types
export type Nullable<T> = T | null
export type Optional<T> = T | undefined
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends Record<string, unknown> ? DeepPartial<T[P]> : T[P]
}

// Function types
export type InputValidator = (value: InputValue, rule: ValidationRule) => ValidationResult
export type InputFormatter = (value: InputValue) => InputValue
export type InputTransformer = (value: InputValue, direction: 'input' | 'output') => InputValue

// Hooks and composables types
export interface UseEditFormInputsReturn {
  isLoading: Ref<boolean>
  inputs: Ref<IBaseEditFormInput[]>
  data: Ref<Record<string, InputValue>>
  updateData: (data: Record<string, InputValue>) => void
  validateInputs: () => Promise<FormValidationResult>
  resetForm: () => void
}

export interface FormValidationResult {
  valid: boolean
  errors: Record<string, string[]>
}
