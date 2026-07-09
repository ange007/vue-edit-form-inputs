import { BaseInputProps } from '../base/types';

export interface DateInputProps extends BaseInputProps {
  modelValue: string;
  adapter?: string;
  min?: string;
  max?: string;
  form?: string;
  locale?: string;
  format?: string;
  showWeekNumbers?: boolean;
  weekStart?: number;
}

export interface DateConfig {
  format: string;
  locale: string;
  weekStart: number;
  showWeekNumbers: boolean;
  minDate: Date | null;
  maxDate: Date | null;
}
