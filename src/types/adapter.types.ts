import { Component } from 'vue';

// Base component configuration
export interface ComponentConfig {
  component: string | Component;
  props?: Record<string, any>;
}

// Input specific configurations
export interface BaseInputConfig extends ComponentConfig {
  wrapperComponent?: string | Component;
  wrapperProps?: Record<string, any>;
  labelComponent?: string | Component;
  labelProps?: Record<string, any>;
  validationRules?: Record<string, any>;
  helpText?: string;
  customClass?: string;
  events?: string[];
}

// Configuration options for adapters
export interface AdapterOptions {
  debug?: boolean;
  customComponents?: Record<string, Component>;
  globalProps?: Record<string, any>;
  validationStrategy?: 'native' | 'custom';
}

// UI Adapter interface
export interface UIAdapter {
  name?: string;
  version?: string;
  inputs: InputAdapterConfig;
  layout: LayoutAdapterConfig & Record<string, ComponentConfig>;
  buttons: ButtonAdapterConfig;
  setup?: () => void;
  cleanup?: () => void;
  validateField?: (value: any, rules: any) => Promise<boolean>;

  // Framework specific options
  options?: {
    prefix?: string;
    useWrapper?: boolean;
    defaultProps?: Record<string, any>;
    useValidationStates?: boolean;
    validationStateProps?: {
      state: boolean | null;
      invalidFeedback?: string;
      validFeedback?: string;
      tooltip?: boolean;
    };
  };
}

export interface InputAdapterConfig {
  text: BaseInputConfig;
  number: BaseInputConfig;
  password: BaseInputConfig;
  email: BaseInputConfig;
  textarea: BaseInputConfig;
  select: BaseInputConfig;
  checkbox: BaseInputConfig;
  radio: BaseInputConfig;
  range: BaseInputConfig;
  file: BaseInputConfig;
  date: BaseInputConfig;
  time: BaseInputConfig;
  [key: string]: BaseInputConfig;
}

// Layout specific configurations
export interface LayoutAdapterConfig {
  form: ComponentConfig;
  formGroup: ComponentConfig;
  row: ComponentConfig;
  col: ComponentConfig;
  card: ComponentConfig;
  tabs: ComponentConfig;
  tab: ComponentConfig;
  alert: ComponentConfig;
  modal?: ComponentConfig;
  collapse?: ComponentConfig;
  accordion?: ComponentConfig;
  [key: string]: ComponentConfig | undefined;
}

// Button specific configurations
export interface ButtonAdapterConfig {
  button: ComponentConfig;
  submit: ComponentConfig;
  reset: ComponentConfig;
  loading: ComponentConfig;
}
