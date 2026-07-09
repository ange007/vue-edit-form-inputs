import { BaseInputProps } from '../base/types';

export interface TagsInputProps extends BaseInputProps {
  modelValue: string[];
  adapter?: string;
  form?: string;
  allowDuplicates?: boolean;
  maxTags?: number;
  minLength?: number;
  maxLength?: number;
  delimiters?: string[];
  validatePattern?: RegExp | null;
  allowCreate?: boolean;
  suggestions?: string[];
  caseSensitive?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
}
