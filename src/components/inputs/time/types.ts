import { BaseInputProps } from '../base/types';

export interface TimeInputProps extends BaseInputProps {
  modelValue: string;
  adapter?: string;
  min?: string;
  max?: string;
  step?: number;
  form?: string;
  format?: '12h' | '24h';
  showSeconds?: boolean;
}
