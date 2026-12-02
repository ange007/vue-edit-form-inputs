import type { IBaseEditFormInput, TBaseFormInputSchema } from '../../types/interfaces';
import type { PluginRegistry } from '../PluginRegistry';
import { STRUCTURE_TYPES } from './typeLists';
import { COMPONENT_MAP } from '../../utils/form/inputRendering';
import type { InputConstructor } from './types';
import { isStaticFlag } from '../../schema/conditions';
import { resolveLocalizedText } from '../../utils/localizedText';

/**
 * Behaviour shared by every built-in input the factory creates. The plugin
 * registry is resolved through getRegistry() so a factory-scoped registry
 * (not always the global one) decides plugin component overrides.
 */
abstract class DefaultInputBase implements IBaseEditFormInput {
  protected schema: TBaseFormInputSchema;
  protected options: any;

  constructor(schema: TBaseFormInputSchema, options: any = {}) {
    this.schema = schema;
    this.options = options;
  }

  protected abstract getRegistry(): PluginRegistry;

  getType(): string {
    return this.schema.type;
  }

  getKey(): string | number {
    return this.schema.key || '';
  }

  getLabel(): string {
    // A language map ({ en, uk }) resolves to the form language here; the form re-resolves it by the UI locale.
    const label = resolveLocalizedText(this.schema.label, undefined, this.options?.language);

    return typeof label === 'string' ? label : '';
  }

  getPlaceholder(): string {
    const placeholder = resolveLocalizedText(this.schema.placeholder, undefined, this.options?.language);

    return typeof placeholder === 'string' ? placeholder : '';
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

  getInputs(): IBaseEditFormInput[] {
    // columns uses 'items' instead of 'inputs'
    const source = this.schema.items || this.schema.inputs;

    if (source && Array.isArray(source)) {
      try {
        return source.map(inputSchema => new (this.constructor as any)(inputSchema, this.options));
      } catch (error) {
        console.error('[InputFactory] Error creating child inputs:', error);

        return [];
      }
    }

    return [];
  }

  getOption(key: string, defaultValue?: any): any {
    if (this.schema.options && typeof this.schema.options === 'object' && this.schema.options[key] !== undefined) {
      return this.schema.options[key];
    }

    if (this.schema[key] !== undefined) {
      return (this.schema as any)[key];
    }

    return defaultValue;
  }

  getValidationRules(): any[] {
    return this.schema.validation || [];
  }

  validate(value: any): { valid: boolean; errors: string[] } {
    return { valid: true, errors: [] };
  }

  getStructure(): IBaseEditFormInput[] {
    return [];
  }

  hasStructure(): boolean {
    return !!(this.schema.structure && this.schema.structure.length > 0);
  }

  getColumns(): IBaseEditFormInput[][] {
    return [];
  }

  hasColumns(): boolean {
    return !!(this.schema.columns && this.schema.columns.length > 0);
  }

  getTabs(): Array<{ key: string; label: string; structure: IBaseEditFormInput[] }> {
    return [];
  }

  hasTabs(): boolean {
    return !!(this.schema.tabs && this.schema.tabs.length > 0);
  }

  getCondition(): any {
    return this.schema.condition;
  }

  hasCondition(): boolean {
    return !!this.schema.condition;
  }

  checkCondition(data: Record<string, any>): boolean {
    return true;
  }

  toObject(): TBaseFormInputSchema {
    return { ...this.schema };
  }

  clone(): IBaseEditFormInput {
    return new (this.constructor as any)(this.schema, this.options);
  }

  getClass(): string | string[] {
    return this.schema.class || '';
  }

  getStyle(): Record<string, any> {
    return this.schema.style || {};
  }

  getAttributes(): Record<string, any> {
    return this.schema.attributes || {};
  }

  getMeta(): Record<string, any> {
    return { ...(this.schema.meta || {}) };
  }

  setMeta(key: string, value: any): void {
    if (!this.schema.meta) {
      this.schema.meta = {};
    }

    this.schema.meta[key] = value;
  }

  // Vue component resolution: a registered plugin first (the factory's scoped registry falls through
  // to the global one), then the built-in component name.
  getComponent(): Promise<any> | string | any {
    const reg = this.getRegistry();

    if (reg.has(this.schema.type)) {
      return reg.get(this.schema.type);
    }

    return COMPONENT_MAP[this.schema.type] || 'TextInput';
  }

  isStructure(): boolean {
    return (STRUCTURE_TYPES as readonly string[]).includes(this.schema.type);
  }
}

/**
 * Create the default input class for a factory; `getRegistry` resolves the
 * factory's (possibly scoped) plugin registry at call time.
 */
export function createDefaultInputClass(getRegistry: () => PluginRegistry): InputConstructor {
  return class DefaultInput extends DefaultInputBase {
    protected getRegistry(): PluginRegistry {
      return getRegistry();
    }
  };
}
