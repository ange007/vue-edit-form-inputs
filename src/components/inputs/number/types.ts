import { BaseInputProps } from '../base/types';

export interface NumberInputProps extends BaseInputProps {
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  format?: boolean | string;
  allowNegative?: boolean;
  currencyPrefix?: string;
  currencySuffix?: string;
}
