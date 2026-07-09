import { BaseInputProps } from '../base/types';

export interface SelectOption {
  value: unknown;
  text?: string;
  label?: string;
  disabled?: boolean;
  selected?: boolean;
  icon?: string;
  class?: string;
  [key: string]: unknown; // Allow additional properties
}

export interface SelectInputProps extends BaseInputProps {
  options: SelectOption[];
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  closeOnSelect?: boolean;
  placeholder?: string;
  noOptionsText?: string;
  groupBy?: string;
  trackBy?: string;
  valueBy?: string;
  labelBy?: string;
  loading?: boolean;
  maxHeight?: number | string;
  optionHeight?: number;
  hideSelected?: boolean;
  searchUrl?: string;
  searchParams?: Record<string, unknown>;
  dir?: 'ltr' | 'rtl';
  adapter?: string;
}

export interface SelectEvents {
  'update:modelValue': [value: unknown];
  'search': [query: string | { search: string; loading: (isLoading: boolean) => void }];
  'search-change': [query: string];
  'open': [];
  'close': [];
  'select': [option: SelectOption];
  'deselect': [option: SelectOption];
  'clear': [];
  'change': [value: unknown];
  'blur': [];
}
