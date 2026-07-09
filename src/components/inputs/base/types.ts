import { Component } from 'vue';

// Base interfaces for all components
export interface BaseInputProps {
  modelValue: any;
  label?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  errorMessage?: string;
  class?: string;
  framework?: string;
}

export interface ValidationRule {
  validator: (value: any) => boolean | Promise<boolean>;
  message: string;
}

export interface ValidationRules {
  required?: boolean | string;
  min?: number | { value: number; message: string };
  max?: number | { value: number; message: string };
  minLength?: number | { value: number; message: string };
  maxLength?: number | { value: number; message: string };
  pattern?: RegExp | { value: RegExp; message: string };
  custom?: ValidationRule[];
}

// Base interface for a component adapter
export interface ComponentAdapter {
  component: string | Component;
  props?: Record<string, any>;
  events?: string[];
  slots?: Record<string, (props: any) => any>;
}
