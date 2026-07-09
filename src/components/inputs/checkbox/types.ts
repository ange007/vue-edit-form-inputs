import { BaseInputProps } from '../base/types';

export interface CheckboxInputProps extends BaseInputProps {
  trueValue?: any;
  falseValue?: any;
  indeterminate?: boolean;
  switch?: boolean;
  inline?: boolean;
  buttonStyle?: boolean;
  buttonVariant?: string;
  size?: 'sm' | 'md' | 'lg';
}

export interface CheckboxGroupProps extends Omit<CheckboxInputProps, 'modelValue'> {
  modelValue: any[];
  options: Array<{
    value: any;
    text: string;
    disabled?: boolean;
  }>;
  stacked?: boolean;
}
