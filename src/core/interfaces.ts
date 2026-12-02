export interface IBaseEditFormInput {
  getType(): string;
  getKey(): string | number | undefined;
  getLabel?(): string | undefined;
  getValue?(): any;
  getInputs?(): any[];
  getOption?(key: string, defaultValue?: any): any;
  isStructure?(): boolean;
  hasStructure?(): boolean;
  getStructure?(): any[];
  hasTabs?(): boolean;
  getTabs?(): Array<{ key: string; label?: string; structure: any[] }>;
  hasColumns?(): boolean;
  getColumns?(): any[][];
  hasInputs?(): boolean;
  getComponent(): any;
  toObject?(): any;
}
