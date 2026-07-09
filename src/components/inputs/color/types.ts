import { BaseInputProps } from '../base/types';

export interface ColorInputProps extends BaseInputProps {
  modelValue: string;
  adapter?: string;
  form?: string;
  defaultValue?: string;
  format?: 'hex' | 'rgb' | 'rgba' | 'hsl';
  swatches?: string[];
}

export interface ColorInputEmits {
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
  (e: 'input', value: string): void;
}
