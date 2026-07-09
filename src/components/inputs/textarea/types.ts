import { BaseInputProps } from '../base/types';

export interface TextareaInputProps extends BaseInputProps {
  modelValue: string;
  adapter?: string;
  rows?: number;
  cols?: number;
  minLength?: number;
  maxLength?: number;
  wrap?: 'soft' | 'hard';
  autosize?: boolean;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
}
