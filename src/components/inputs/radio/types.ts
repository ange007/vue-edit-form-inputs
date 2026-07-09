import { BaseInputProps } from '../base/types';

export interface RadioOption {
  value: string | number | boolean;
  text: string;
  disabled?: boolean;
  class?: string;
}

export interface RadioInputProps extends BaseInputProps {
  options: RadioOption[];
  inline?: boolean;
  buttonStyle?: boolean;
  buttonVariant?: string;
  size?: 'sm' | 'md' | 'lg';
  stacked?: boolean;
  required?: boolean;
}
