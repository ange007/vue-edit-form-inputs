// Basic meta type for inputs/structures
export interface InputMetaAttribute {
  name: string;
  type: string;
  description?: string;
  required?: boolean;
  default?: unknown;
  enum?: readonly unknown[];
}

export interface InputMeta {
  type: string;
  title?: string;
  description?: string;
  isStructure?: boolean;
  attributes?: InputMetaAttribute[];
}
