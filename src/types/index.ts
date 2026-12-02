export * from './interfaces';
export * from './input-types';
export * from './structure-types';
export * from './adapter.types';

export type DeepLevel = number;
export type InputKey = string | number;
export type InputValue = string | number | boolean | null | undefined | Record<string, unknown> | InputValue[];

export interface ValidationRule {
  name: string;
  params?: Array<string | number | boolean | null | undefined>;
  message?: string;
  /** An inline function rule (`(value, ctx) => true | string | Promise`); `name` is then `__inline_<n>`. */
  validator?: (
    value: any,
    ctx: any
  ) => boolean | string | null | undefined | Promise<boolean | string | null | undefined>;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface LocaleMessages {
  [key: string]: string | LocaleMessages;
}

export interface I18nConfig {
  locale: string;
  fallbackLocale?: string;
  messages: Record<string, LocaleMessages>;
}

export type ComponentType = string | Record<string, unknown>;

export interface UIAdapter {
  FormGroup: ComponentType;
  FormInput: ComponentType;
  FormSelect: ComponentType;
  FormTextarea: ComponentType;
  FormCheckbox: ComponentType;
  FormRadio: ComponentType;
  FormFile: ComponentType;
  FormRange: ComponentType;
  Button: ComponentType;
  Spinner: ComponentType;
  Card: ComponentType;
  Tabs: ComponentType;
  TabPane: ComponentType;
  Row: ComponentType;
  Col: ComponentType;
  Alert: ComponentType;
}

export interface ComponentOptions {
  isFlatten?: boolean;
  isMultiLang?: boolean;
  deepLevel?: DeepLevel;
  debounceDelay?: number;
  validation?: {
    enabled?: boolean;
    provider?: string;
  };
  ui?: {
    adapter?: string;
    theme?: string;
  };
}

import { Ref } from 'vue';
import { IBaseEditFormInput } from './interfaces';

export interface InputChangeEvent {
  key: InputKey;
  value: InputValue;
  input: IBaseEditFormInput;
  index?: number;
}

export interface FormUpdateEvent {
  data: Record<string, InputValue>;
  input?: IBaseEditFormInput;
  changes?: Record<string, InputValue>;
}

export interface ComponentState {
  isLoading: boolean;
  isInitializing: boolean;
  isMounting: boolean;
  isUpdatingData: boolean;
  isEmitting: boolean;
  isReadingInputs: boolean;
}

export interface ComponentError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends Record<string, unknown> ? DeepPartial<T[P]> : T[P];
};

export type InputValidator = (value: InputValue, rule: ValidationRule) => ValidationResult;
export type InputFormatter = (value: InputValue) => InputValue;
export type InputTransformer = (value: InputValue, direction: 'input' | 'output') => InputValue;

export type { UseEditFormInputsReturn } from './interfaces';

export interface FormValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
}
