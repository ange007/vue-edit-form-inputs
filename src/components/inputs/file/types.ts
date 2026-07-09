import { BaseInputProps } from '../base/types';

export interface FileInputProps extends BaseInputProps {
  modelValue: File | FileList | null;
  adapter?: string;
  multiple?: boolean;
  accept?: string;
  capture?: boolean | 'user' | 'environment';
  maxSize?: number;
  maxFiles?: number;
  form?: string;
  preview?: boolean;
  dropzone?: boolean;
  validateOnDrop?: boolean;
}

export interface FileValidation {
  valid: boolean;
  errors: string[];
}
