import { BaseInputProps } from '../base/types';

export interface RichTextInputProps extends BaseInputProps {
  modelValue: string;
  adapter?: string;
  form?: string;
  minHeight?: string;
  maxHeight?: string;
  toolbar?: string[];
  formats?: string[];
}

export interface RichTextEditor {
  root: HTMLElement;
  clipboard: Record<string, unknown>;
  scroll: Record<string, unknown>;
  selection: Record<string, unknown>;
  getContents(): Record<string, unknown>;
  setContents(delta: Record<string, unknown>): void;
  setText(text: string): void;
  enable(enabled: boolean): void;
  disable(): void;
  on(eventName: string, handler: () => void): void;
  off(eventName: string, handler: () => void): void;
}
