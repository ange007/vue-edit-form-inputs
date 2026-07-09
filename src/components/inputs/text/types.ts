import { BaseInputProps } from '../base/types';

export interface TextInputProps extends BaseInputProps {
  type?: 'text' | 'email' | 'password' | 'tel' | 'url';
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  autocomplete?: string;
  trim?: boolean;
}
