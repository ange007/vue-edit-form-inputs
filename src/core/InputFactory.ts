import { IInputFactory, IBaseEditFormInput, TBaseFormInputSchema } from '../types/interfaces';
import { InputType, AnyInputSchema } from '../types/input-types';
import { StructureType, AnyStructureSchema } from '../types/structure-types';
import { getMeta as getInputTypeMeta } from './meta/InputMetaRegistry';
import { initializeDefaultInputMeta } from './meta/register-defaults';
import { pluginRegistry, InputPlugin, type PluginRegistry } from './PluginRegistry';
import { getLogger } from '../utils/Logger';

// Initialize default input metas once at module load
try {
 initializeDefaultInputMeta();
} catch (e) { /* noop */ }

// Input constructor type
type InputConstructor = new (schema: TBaseFormInputSchema, options?: any) => IBaseEditFormInput

// Vue component type
type VueComponent = any

// Input type registration interface
interface InputTypeRegistration {
  constructor: InputConstructor
  component: VueComponent
  defaultProps?: Record<string, any>
  validator?: (schema: TBaseFormInputSchema) => boolean
}

/**
 * PluginInputWrapper - wraps plugin components to implement IBaseEditFormInput.
 */
class PluginInputWrapper implements IBaseEditFormInput {
  private plugin: InputPlugin
  private schema: TBaseFormInputSchema
  private options: any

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
    return this.schema.required || false;
  }

  isDisabled(): boolean {
    return this.schema.disabled || false;
  }

  isReadonly(): boolean {
    return this.schema.readonly || false;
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

// Input factory class
export class InputFactory implements IInputFactory {
  // Registered input types
  private inputTypes: Map<string, InputTypeRegistration> = new Map()

  private defaultOptions: any = {}

  private debugMode = false

  // Plugin registry used for type lookups; defaults to the global singleton
  // when no scoped registry is supplied (preserves prior behavior).
  private registry: PluginRegistry = pluginRegistry

  constructor(options: any = {}) {
    this.defaultOptions = options;
    this.debugMode = options.debug === true || options.verbose === true;
    if (options.registry) {
      this.registry = options.registry as PluginRegistry;
    }

    this.registerDefaultInputTypes();
    if (this.debugMode) {
      console.log('[InputFactory] Initialized with options:', options);
    }
  }

  // Allow late binding (e.g. when the registry is resolved after factory creation)
  setRegistry(registry: PluginRegistry): void {
    this.registry = registry;
  }

  // Register an input type
  registerInputType(type: string, component: VueComponent, constructor?: InputConstructor, options: Partial<InputTypeRegistration> = {}): void {
    if (this.inputTypes.has(type)) {
      if (this.debugMode) {
        getLogger().warn("core", String(`[InputFactory] Input type '${type}' is already registered. Overriding...`));
      }
    }

    const inputConstructor = constructor || this.createDefaultConstructor(type);

    const registration: InputTypeRegistration = {
      constructor: inputConstructor,
      component,
      defaultProps: options.defaultProps || {},
      validator: options.validator || this.createDefaultValidator(type)
    };

    this.inputTypes.set(type, registration);
    if (this.debugMode) {
      // console.log(`[InputFactory] Registered input type: ${type}`)
    }
  }

  // Unregister an input type
  unregisterInputType(type: string): void {
    if (this.inputTypes.has(type)) {
      this.inputTypes.delete(type);
      if (this.debugMode) {
        // console.log(`[InputFactory] Unregistered input type: ${type}`)
      }
    } else {
      if (this.debugMode) {
        getLogger().warn("core", String(`[InputFactory] Input type '${type}' is not registered`));
      }
    }
  }

  // Check if an input type is registered
  hasInputType(type: string): boolean {
    return this.inputTypes.has(type) || this.registry.has(type);
  }

  // Get all registered types
  getInputTypes(): string[] {
    const builtInTypes = Array.from(this.inputTypes.keys());
    const pluginTypes = Array.from(this.registry.getAll().keys());

    return Array.from(new Set([...builtInTypes, ...pluginTypes]));
  }

  // Create an input from a schema
  createInput(schema: TBaseFormInputSchema): IBaseEditFormInput {
    const type = schema.type;

    // Debug: log schema key
    if (!schema.key) {
      getLogger().warn("core", `[InputFactory] createInput: Schema missing key! (type: ${type})`, schema);
    }

    if (!this.hasInputType(type)) {
      throw new Error(`[InputFactory] Unknown input type: ${type}`);
    }

    // Check built-in types first
    if (this.inputTypes.has(type)) {
      const registration = this.inputTypes.get(type)!;

      if (registration.validator && !registration.validator(schema)) {
        throw new Error(`[InputFactory] Invalid schema for input type: ${type}`);
      }

      try {
        const input = new registration.constructor(schema, this.defaultOptions);

        if (this.debugMode) {
          // console.log(`[InputFactory] Created input: ${type} with key: ${input.getKey()}`)
        }

        return input;
      } catch (error) {
        console.error(`[InputFactory] Error creating input of type ${type}:`, error);
        throw error;
      }
    }

    // Then check plugins
    if (this.registry.has(type)) {
      const plugin = this.registry.getPlugin(type);

      if (plugin) {
        try {
          const input = this.createPluginInput(plugin, schema);

          if (this.debugMode) {
            // console.log(`[InputFactory] Created plugin input: ${type} with key: ${schema.key}`)
          }

          return input;
        } catch (error) {
          console.error(`[InputFactory] Error creating plugin input of type ${type}:`, error);
          throw error;
        }
      }
    }

    throw new Error(`[InputFactory] Failed to create input for type: ${type}`);
  }

  // Create an input from a plugin
  private createPluginInput(plugin: InputPlugin, schema: TBaseFormInputSchema): IBaseEditFormInput {
    return new PluginInputWrapper(plugin, schema, this.defaultOptions);
  }

  // Synchronous version of createInput (for synchronous builders)
  createInputSync(schema: TBaseFormInputSchema): IBaseEditFormInput | null {
    const type = schema.type as InputType;

    // Fall back to 'text' if no type specified
    if (!type) {
      if (this.debugMode) {
        getLogger().warn("core", String(`[InputFactory] No type specified, using fallback: text`));
      }

      return this.createInputSync({ ...schema, type: 'text' });
    }

    // Return null for unknown types
    if (!this.hasInputType(type)) {
      if (this.debugMode) {
        getLogger().warn("core", String(`[InputFactory] Unknown input type: ${type}`));
      }

      return null;
    }

    // Plugin-ONLY type (registered via pluginRegistry, no built-in entry — e.g.
    // 'icon'). The async createInput() handles this via the registry, but the
    // SYNC path (used by InputsBuilder-driven admin forms) only consulted
    // `inputTypes` and so silently fell back for plugin-only types. Mirror the
    // async path here. (Built-in types overridden by a plugin — map/code/etc. —
    // still take the built-in branch below; their component swap happens at
    // resolveComponent time via the registry.)
    if (!this.inputTypes.has(type)) {
      const plugin = this.registry.getPlugin(type);

      if (plugin) {
        return this.createPluginInput(plugin, schema);
      }

      return null;
    }

    const registration = this.inputTypes.get(type)!;

    if (registration.validator && !registration.validator(schema)) {
      throw new Error(`[InputFactory] Invalid schema for input type: ${type}`);
    }

    try {
      const input = new registration.constructor(schema, this.defaultOptions);

      if (this.debugMode) {
        // console.log(`[InputFactory] Created input: ${type} with key: ${input.getKey()}`)
      }

      return input;
    } catch (error) {
      console.error(`[InputFactory] Error creating input of type ${type}:`, error);
      throw error;
    }
  }

  // Get the component for an input type
  getComponent(type: string): VueComponent | null {
    const registration = this.inputTypes.get(type);

    return registration ? registration.component : null;
  }

  // Validate a schema using the registered validator
  validateSchema(type: string, schema: TBaseFormInputSchema): boolean {
    const registration = this.inputTypes.get(type);

    if (!registration) {
      return true; // treat unregistered types as valid
    }

    if (registration.validator) {
      return registration.validator(schema);
    }

    return true; // no validator means valid
  }

  // Create a Vue component for an input type with merged props
  createInputComponent(type: string, props: any): VueComponent {
    if (!this.hasInputType(type)) {
      throw new Error(`[InputFactory] Unknown input type: ${type}`);
    }

    const registration = this.inputTypes.get(type)!;

    const mergedProps = {
      ...registration.defaultProps,
      ...props
    };

    return {
      ...registration.component,
      props: mergedProps
    };
  }

  // Check that a registered type has both constructor and component
  validateInputType(type: string): boolean {
    if (!this.hasInputType(type)) {
      return false;
    }

    const registration = this.inputTypes.get(type)!;

    return !!(registration.constructor && registration.component);
  }

  // Get registration info for a type
  getInputTypeInfo(type: string): InputTypeRegistration | null {
    return this.inputTypes.get(type) || null;
  }

  // Create multiple inputs from an array of schemas
  createInputs(schemas: TBaseFormInputSchema[]): IBaseEditFormInput[] {
    const inputs: IBaseEditFormInput[] = [];

    for (const schema of schemas) {
      try {
        const input = this.createInput(schema);

        inputs.push(input);
      } catch (error) {
        console.error(`[InputFactory] Error creating input from schema:`, schema, error);
        // Skip failed inputs; caller can check count vs schemas.length if needed
      }
    }

    if (this.debugMode) {
      // console.log(`[InputFactory] Created ${inputs.length} inputs from ${schemas.length} schemas`)
    }

    return inputs;
  }

  // Clone the factory with new options
  clone(newOptions: any = {}): InputFactory {
    const clonedFactory = new InputFactory({
      ...this.defaultOptions,
      ...newOptions
    });

    // Copy all registered types
    for (const [type, registration] of this.inputTypes.entries()) {
      clonedFactory.inputTypes.set(type, { ...registration });
    }

    if (this.debugMode) {
      // console.log('[InputFactory] Cloned factory with new options')
    }

    return clonedFactory;
  }

  // Reset to default state
  reset(): void {
    this.inputTypes.clear();
    this.registerDefaultInputTypes();
    if (this.debugMode) {
      // console.log('[InputFactory] Reset to default state')
    }
  }

  // Register all default input types
  private registerDefaultInputTypes(): void {
    this.registerBasicInputTypes();
    this.registerStructureTypes();

    if (this.debugMode) {
      // console.log('[InputFactory] Registered default input types')
    }
  }

  // Register basic input types
  private registerBasicInputTypes(): void {
    const basicTypes: InputType[] = [
      'text', 'number', 'email', 'password', 'url', 'tel', 'search',
      'textarea', 'select', 'checkbox', 'radio', 'date', 'time',
      'file', 'image', 'range', 'color', 'hidden', 'editor', 'map',
      'code', 'checkbox-group', 'spin-number', 'button',
      // Additional types
      'tags', 'rich-text', 'switch',
      // PHP date types: date-time (DateTimeInput), date-range (DateRangeInput)
      'date-time', 'date-range',
      // Phase 9 ports
      'button-toggle-group', 'select-search', 'combobox',
      // Plugin-only aliases (CustomImageUploader plugin overrides — fallback to ImageInput)
      'image-uploader',
      // Color/gradient inputs
      'color-palette', 'gradient'
    ];

    for (const type of basicTypes) {
      // Register with placeholder components until real components are wired up
      this.registerInputType(
        type,
        this.createPlaceholderComponent(type),
        this.createDefaultConstructor(type)
      );
    }
  }

  // Register structure types
  private registerStructureTypes(): void {
    const structureTypes: StructureType[] = [
      'tabs', 'tab', 'columns', 'column', 'list', 'compact-list', 'card', 'group', 'accordion', 'accordion-section',
      'stepper', 'grid', 'panel', 'section', 'switch-section', 'multilang-section'
    ];

    for (const type of structureTypes) {
      this.registerInputType(
        type,
        this.createPlaceholderComponent(type),
        this.createDefaultConstructor(type)
      );
    }
  }

  // Create a default constructor for a given type
  private createDefaultConstructor(type: string): InputConstructor {
    // Capture the factory so DefaultInput can resolve its (possibly scoped)
    // plugin registry instead of always falling back to the global one.
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const factory = this;

    return class DefaultInput implements IBaseEditFormInput {
      private schema: TBaseFormInputSchema
      private options: any

      constructor(schema: TBaseFormInputSchema, options: any = {}) {
        this.schema = schema;
        this.options = options;
      }

      getType(): string {
 return this.schema.type;
}
      getKey(): string | number {
 return this.schema.key || '';
}
      getLabel(): string {
 return typeof this.schema.label === 'string' ? this.schema.label : '';
}
      getPlaceholder(): string {
 return typeof this.schema.placeholder === 'string' ? this.schema.placeholder : '';
}
      getValue(): any {
 return this.schema.value;
}
      getDefault(): any {
 return this.schema.default;
}

      isRequired(): boolean {
 return this.schema.required || false;
}
      isDisabled(): boolean {
 return this.schema.disabled || false;
}
      isReadonly(): boolean {
 return this.schema.readonly || false;
}
      isHidden(): boolean {
 return this.schema.hidden || false;
}
      isFlatten(): boolean {
 return false;
}

      getOptions(): Array<{ value: any; label: string; disabled?: boolean }> {
        if (!this.schema.options) {
return [];
}

        if (Array.isArray(this.schema.options)) {
return this.schema.options as any[];
}

        // If it's a Record, try to convert to array
        if (typeof this.schema.options === 'object') {
          const opts = this.schema.options as any;

          if (opts.items && Array.isArray(opts.items)) {
return opts.items;
}

          // Fallback: convert object to array
          return Object.entries(opts).map(([key, val]) => ({ value: key, label: String(val) }));
        }

        return [];
      }
      hasOptions(): boolean {
        if (!this.schema.options) {
return false;
}

        if (Array.isArray(this.schema.options)) {
return this.schema.options.length > 0;
}

        if (typeof this.schema.options === 'object') {
          const opts = this.schema.options as any;

          if (opts.items && Array.isArray(opts.items)) {
return opts.items.length > 0;
}

          return Object.keys(opts).length > 0;
        }

        return false;
      }

      // Structure methods for tabs, columns, list, etc.
      getInputs(): IBaseEditFormInput[] {
        // columns uses 'items' instead of 'inputs'
        const source = this.schema.items || this.schema.inputs;

        if (source && Array.isArray(source)) {
          try {
            // console.log('[InputFactory] getInputs() for type:', this.schema.type, 'source:', source)
            return source.map((inputSchema, index) => {
              const childInput = new DefaultInput(inputSchema, this.options);

              // console.log('[InputFactory] Created child input at index', index, 'with key:', childInput.getKey())
              return childInput;
            });
          } catch (error) {
            console.error('[InputFactory] Error creating child inputs:', error);

            return [];
          }
        }

        return [];
      }

      getOption(key: string, defaultValue?: any): any {
        // 1) explicit in options
        if (this.schema.options && typeof this.schema.options === 'object' && this.schema.options[key] !== undefined) {
          return this.schema.options[key];
        }

        // 2) backward-compat direct on schema
        if (this.schema[key] !== undefined) {
          return (this.schema as any)[key];
        }

        // 3) meta default
        try {
          const meta = getInputTypeMeta(this.schema.type);
          const attr = meta?.attributes?.find(a => a.name === key);

          if (attr && attr.default !== undefined) {
return typeof attr.default === 'object' ? JSON.parse(JSON.stringify(attr.default)) : attr.default;
}
        } catch (e) { /* noop */ }

        // 4) fallback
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
        try {
          const meta = getInputTypeMeta(this.schema.type);

          return { ...(meta || {}), ...(this.schema.meta || {}) };
        } catch (e) {
          return this.schema.meta || {};
        }
      }
      setMeta(key: string, value: any): void {
        if (!this.schema.meta) {
this.schema.meta = {};
}

        this.schema.meta[key] = value;
      }

      // Vue component resolution
      getComponent(): Promise<any> | string | any {
        // Check plugins first (uses factory's scoped registry — falls through
        // to the global registry when not overridden).
        const reg = (factory as any).registry as PluginRegistry;

        if (reg.has(this.schema.type)) {
          const plugin = reg.get(this.schema.type);

          return plugin;
        }

        // Fall back to built-in component mapping
        return this.getVueComponentForType(this.schema.type);
      }

      isStructure(): boolean {
        try {
          const meta = getInputTypeMeta(this.schema.type);

          if (meta && typeof meta.isStructure === 'boolean') {
return !!meta.isStructure;
}
        } catch (e) { /* noop */ }

        const structureTypes = ['tabs', 'tab', 'columns', 'column', 'list', 'compact-list', 'section', 'switch-section', 'multilang-section', 'card', 'group', 'accordion', 'accordion-section', 'stepper', 'grid', 'panel'];

        // console.log(`[InputFactory] isStructure check for type: ${this.schema.type}, result: ${structureTypes.includes(this.schema.type)}`)
        return structureTypes.includes(this.schema.type);
      }

      // Map type to registered Vue component name
      private getVueComponentForType(type: string): string {
        const componentMap: Record<string, string> = {
          // Input components
          'text': 'TextInput',
          'email': 'TextInput',
          'password': 'TextInput',
          'url': 'TextInput',
          'tel': 'TextInput',
          'search': 'TextInput',
          'textarea': 'TextareaInput',
          'select': 'SelectInput',
          'checkbox': 'CheckboxInput',
          'radio': 'RadioInput',
          'number': 'NumberInput',
          'range': 'RangeInput',
          'date': 'DateInput',
          'datetime': 'DateInput',
          'datetime-local': 'DateInput',
          'time': 'TimeInput',
          'month': 'DateInput',
          'week': 'DateInput',
          'button': 'ButtonInput',
          'code': 'CodeInput',
          'editor': 'EditorInput',
          'image': 'ImageInput',
          'map': 'MapInput',
          'checkbox-group': 'CheckboxGroupInput',
          'spin-number': 'SpinNumberInput',
          'color': 'ColorInput',
          'switch': 'SwitchInput',
          'tags': 'TagsInput',
          'rich-text': 'RichTextInput',
          'file': 'FileInput',

          // Structure components
          'tabs': 'Tabs',
          'tab': 'Tabs',
          'columns': 'Columns',
          'column': 'Columns',
          'list': 'List',
          'compact-list': 'CompactList',
          'section': 'Section',
          'switch-section': 'SwitchSection',
          'multilang-section': 'MultiLangSection',
          'accordion': 'Accordion',
          'accordion-section': 'Accordion'
        };

        return componentMap[type] || 'TextInput'; // fallback to TextInput
      }
    };
  }

  // Create a default schema validator for a given type
  private createDefaultValidator(type: string): (schema: TBaseFormInputSchema) => boolean {
    return (schema: TBaseFormInputSchema) => {
      if (!schema.type || schema.type !== type) {
        return false;
      }

      switch (type) {
        case 'select':
        case 'radio':
          // Don't require options - they can be loaded dynamically or empty
          return true;

        case 'range':
          // Range can work without explicit min/max (uses defaults 0-100)
          return true;

        case 'tabs':
          const tabsSchema = schema as any;
          // Support tabs, inputs, and items array formats
          const tabsArray = tabsSchema.tabs || tabsSchema.inputs || tabsSchema.items;

          return !!(tabsArray && Array.isArray(tabsArray));

        case 'columns':
          const columnsSchema = schema as any;
          // Support columns, inputs, and items array formats
          const columnsArray = columnsSchema.columns || columnsSchema.inputs || columnsSchema.items;

          // console.log('[InputFactory] Validating columns schema:', { columnsArray, hasArray: !!(columnsArray && Array.isArray(columnsArray)) })
          return !!(columnsArray && Array.isArray(columnsArray));

        default:
          return true;
      }
    };
  }

  // Create a placeholder component for development/fallback
  private createPlaceholderComponent(type: string): VueComponent {
    return {
      name: `${type}Input`,
      props: {
        input: { type: Object, required: true },
        value: { default: null },
        modelValue: { default: null },
        options: { type: Object, default: () => ({}) }
      },
      emits: ['input', 'change', 'update:modelValue', 'update:value'],
      data() {
        return { internalValue: this.modelValue ?? this.value ?? '' };
      },
      watch: {
        modelValue(val) {
          if (val !== this.internalValue) {
this.internalValue = val;
}
        },
        value(val) {
          if (val !== this.internalValue) {
this.internalValue = val;
}
        }
      },
      methods: {
        normalize(e) {
          if (e && typeof e === 'object' && e.target && 'value' in e.target) {
return e.target.value;
}

          if (e && typeof e === 'object' && 'detail' in e && e.detail !== undefined) {
return e.detail;
}

          return e;
        },
        onInput(e) {
          const v = this.normalize(e);

          this.internalValue = v;
          this.$emit('update:modelValue', v);
          this.$emit('update:value', v);
          this.$emit('input', v);
        },
        onChange(e) {
          const v = this.normalize(e);

          this.internalValue = v;
          this.$emit('update:modelValue', v);
          this.$emit('update:value', v);
          this.$emit('change', v);
        }
      },
      template: `
        <div class="input-placeholder">
          <label v-if="input.getLabel()">{{ input.getLabel() }}</label>
          <input :value="internalValue" @input="onInput" @change="onChange" class="form-control" />
          <div class="placeholder-content mt-1">
            [${type.toUpperCase()} INPUT PLACEHOLDER]
          </div>
          <small v-if="input.getPlaceholder()" class="text-muted">{{ input.getPlaceholder() }}</small>
        </div>
      `
    };
  }

  // Debug methods
  getRegisteredTypes(): Record<string, InputTypeRegistration> {
    const types: Record<string, InputTypeRegistration> = {};

    for (const [type, registration] of this.inputTypes.entries()) {
      types[type] = registration;
    }

    return types;
  }

  logRegisteredTypes(): void {
    if (this.debugMode) {
      // console.log('[InputFactory] Registered types:', this.getInputTypes())
    }
  }
}

// Factory function for creating new InputFactory instances
export function createInputFactory(options: any = {}): InputFactory {
  return new InputFactory(options);
}

// Global singleton instance
let globalInputFactory: InputFactory | null = null;

export function getGlobalInputFactory(): InputFactory {
  if (!globalInputFactory) {
    globalInputFactory = new InputFactory();
  }

  return globalInputFactory;
}

export function setGlobalInputFactory(factory: InputFactory): void {
  globalInputFactory = factory;
}

// Type exports
export type { InputConstructor, VueComponent, InputTypeRegistration };
