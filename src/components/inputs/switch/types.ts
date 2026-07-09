import { BaseInputProps } from '../base/types';

export interface SwitchInputProps extends BaseInputProps {
  modelValue: boolean;
  adapter?: string;
  form?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  trueValue?: string | number | boolean;
  falseValue?: string | number | boolean;
  onLabel?: string;
  offLabel?: string;
}

export interface SwitchInputEmits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'change', value: boolean): void;
}
