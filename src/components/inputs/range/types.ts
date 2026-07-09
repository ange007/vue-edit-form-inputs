import { BaseInputProps } from '../base/types';

export interface RangeInputProps extends BaseInputProps {
  modelValue: number;
  adapter?: string;
  min?: number;
  max?: number;
  step?: number;
  tooltip?: boolean;
  tooltipPlacement?: 'top' | 'bottom';
  form?: string;
}

export interface RangeTooltipData {
  show: boolean;
  value: number;
  position: string;
}
