import type { IBaseEditFormInput, TBaseFormInputSchema } from '../../types/interfaces';
import type { InputPlugin } from '../PluginRegistry';
import { isStaticFlag } from '../../schema/conditions';

export class PluginInputWrapper implements IBaseEditFormInput {
  private plugin: InputPlugin;
  private schema: TBaseFormInputSchema;
  private options: any;

  constructor(plugin: InputPlugin, schema: TBaseFormInputSchema, options: any = {}) {
    this.plugin = plugin;
    this.schema = schema;
    this.options = options;
  }

  getType(): string {
    return this.plugin.type;
  }

  getKey(): string {
    return (this.schema.key as string) || '';
  }

  getLabel(): string {
    const label = this.schema.label;

    if (typeof label === 'string') {
      return label;
    }

    if (typeof label === 'object' && label !== null) {
      return label[this.options.language || 'en'] || Object.values(label)[0] || '';
    }

    return '';
  }

  getPlaceholder(): string {
    const placeholder = this.schema.placeholder;

    if (typeof placeholder === 'string') {
      return placeholder;
    }

    if (typeof placeholder === 'object' && placeholder !== null) {
      return placeholder[this.options.language || 'en'] || Object.values(placeholder)[0] || '';
    }

    return '';
  }

  getValue(): any {
    return this.schema.value;
  }

  getDefault(): any {
    return this.schema.default;
  }

  isRequired(): boolean {
    return isStaticFlag(this.schema.required);
  }

  isDisabled(): boolean {
    return isStaticFlag(this.schema.disabled);
  }

  isReadonly(): boolean {
    return isStaticFlag(this.schema.readonly);
  }

  isHidden(): boolean {
    return this.schema.hidden || false;
  }

  isFlatten(): boolean {
    return false;
  }

  isStructure(): boolean {
    return this.plugin.kind === 'structure';
  }

  getOptions(): Array<{ value: any; label: string; disabled?: boolean }> {
    const options = this.schema.options;

    if (Array.isArray(options)) {
      return options.map(opt => ({
        value: opt.value,
        label: typeof opt.label === 'string' ? opt.label : String(opt.value),
        disabled: opt.disabled
      }));
    }

    return [];
  }

  hasOptions(): boolean {
    return Array.isArray(this.schema.options) && this.schema.options.length > 0;
  }

  getValidationRules(): any[] {
    return this.schema.validation || [];
  }

  validate(value: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (this.isRequired() && (value === null || value === undefined || value === '')) {
      errors.push('This field is required');
    }

    return { valid: errors.length === 0, errors };
  }

  getStructure(): IBaseEditFormInput[] {
    return [];
  }

  hasStructure(): boolean {
    return false;
  }

  getColumns(): IBaseEditFormInput[][] {
    return [];
  }

  hasColumns(): boolean {
    return false;
  }

  getTabs(): Array<{ key: string; label: string; structure: IBaseEditFormInput[] }> {
    return [];
  }

  hasTabs(): boolean {
    return false;
  }

  getCondition(): any {
    return this.schema.condition;
  }

  hasCondition(): boolean {
    return !!this.schema.condition;
  }

  checkCondition(data: Record<string, any>): boolean {
    if (!this.hasCondition()) {
      return true;
    }

    return true;
  }

  toObject(): TBaseFormInputSchema {
    return { ...this.schema };
  }

  clone(): IBaseEditFormInput {
    return new PluginInputWrapper(this.plugin, { ...this.schema }, { ...this.options });
  }

  getClass(): string | string[] {
    return this.schema.class || '';
  }

  getStyle(): Record<string, string | number> {
    return this.schema.style || {};
  }

  getAttributes(): Record<string, string | number | boolean> {
    return this.schema.attributes || {};
  }

  getMeta(): Record<string, unknown> {
    return this.schema.meta || {};
  }

  setMeta(key: string, value: unknown): void {
    if (!this.schema.meta) {
      this.schema.meta = {};
    }

    this.schema.meta[key] = value;
  }

  getComponent(): any {
    return this.plugin.component;
  }
}
