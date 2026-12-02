import type { App, Component } from 'vue';
import type { VNode } from 'vue';

export interface FormGroupProps {
  label?: string | VNode | null;
  description?: string | VNode | null;
  for?: string;
  state?: boolean | null;
  invalidFeedback?: string | VNode | null;
}

export interface InputProps {
  name?: string;
  type?: string;
  modelValue?: unknown;
  placeholder?: string;
  disabled?: boolean;
  options?: any[];
  multiple?: boolean;
}

export interface UIAdapter {
  name: string;
  vueVersion: 3;
  components: Record<string, Component | string>;
  install?: (app: App) => void;
  wrapFormGroup?: (slot: () => VNode | VNode[], props: FormGroupProps) => VNode | VNode[];
}

export type AdapterFactory = () => UIAdapter;
