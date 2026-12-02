import { IInputFactory, IBaseEditFormInput, TBaseFormInputSchema } from '../types/interfaces';
import { InputType } from '../types/input-types';
import { pluginRegistry, InputPlugin, type PluginRegistry } from './PluginRegistry';
import { getLogger } from '../utils/Logger';
import { PluginInputWrapper } from './inputs/PluginInputWrapper';
import { createDefaultInputClass } from './inputs/DefaultInput';
import { createDefaultValidator } from './inputs/defaultValidator';
import { createPlaceholderComponent } from './inputs/placeholderComponent';
import { BASIC_INPUT_TYPES, STRUCTURE_TYPES } from './inputs/typeLists';
import type { InputConstructor, VueComponent, InputTypeRegistration } from './inputs/types';

export class InputFactory implements IInputFactory {
  private inputTypes: Map<string, InputTypeRegistration> = new Map();

  private defaultOptions: any = {};

  private debugMode = false;

  // Plugin registry for type lookups; the global singleton when no scoped registry is supplied
  private registry: PluginRegistry = pluginRegistry;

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

  registerInputType(
    type: string,
    component: VueComponent,
    constructor?: InputConstructor,
    options: Partial<InputTypeRegistration> = {}
  ): void {
    if (this.inputTypes.has(type)) {
      if (this.debugMode) {
        getLogger().warn('core', String(`[InputFactory] Input type '${type}' is already registered. Overriding...`));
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
    }
  }

  unregisterInputType(type: string): void {
    if (this.inputTypes.has(type)) {
      this.inputTypes.delete(type);
      if (this.debugMode) {
      }
    } else {
      if (this.debugMode) {
        getLogger().warn('core', String(`[InputFactory] Input type '${type}' is not registered`));
      }
    }
  }

  hasInputType(type: string): boolean {
    return this.inputTypes.has(type) || this.registry.has(type);
  }

  getInputTypes(): string[] {
    const builtInTypes = Array.from(this.inputTypes.keys());
    const pluginTypes = Array.from(this.registry.getAll().keys());

    return Array.from(new Set([...builtInTypes, ...pluginTypes]));
  }

  createInput(schema: TBaseFormInputSchema): IBaseEditFormInput {
    const type = schema.type;

    if (!schema.key) {
      getLogger().warn('core', `[InputFactory] createInput: Schema missing key! (type: ${type})`, schema);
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
        }

        return input;
      } catch (error) {
        console.error(`[InputFactory] Error creating input of type ${type}:`, error);
        throw error;
      }
    }

    if (this.registry.has(type)) {
      const plugin = this.registry.getPlugin(type);

      if (plugin) {
        try {
          const input = this.createPluginInput(plugin, schema);

          if (this.debugMode) {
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

  private createPluginInput(plugin: InputPlugin, schema: TBaseFormInputSchema): IBaseEditFormInput {
    return new PluginInputWrapper(plugin, schema, this.defaultOptions);
  }

  createInputSync(schema: TBaseFormInputSchema): IBaseEditFormInput | null {
    const type = schema.type as InputType;

    if (!type) {
      if (this.debugMode) {
        getLogger().warn('core', String(`[InputFactory] No type specified, using fallback: text`));
      }

      return this.createInputSync({ ...schema, type: 'text' });
    }

    if (!this.hasInputType(type)) {
      if (this.debugMode) {
        getLogger().warn('core', String(`[InputFactory] Unknown input type: ${type}`));
      }

      return null;
    }

    // Plugin-ONLY type (registered via pluginRegistry, no built-in entry, e.g. `icon`): the sync path
    // must resolve it like the async createInput(). Built-in types overridden by a plugin take the
    // built-in branch below; their component swap happens at resolveComponent time.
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
      }

      return input;
    } catch (error) {
      console.error(`[InputFactory] Error creating input of type ${type}:`, error);
      throw error;
    }
  }

  getComponent(type: string): VueComponent | null {
    const registration = this.inputTypes.get(type);

    return registration ? registration.component : null;
  }

  validateSchema(type: string, schema: TBaseFormInputSchema): boolean {
    const registration = this.inputTypes.get(type);

    if (!registration) {
      return true;
    }

    if (registration.validator) {
      return registration.validator(schema);
    }

    return true;
  }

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

  validateInputType(type: string): boolean {
    if (!this.hasInputType(type)) {
      return false;
    }

    const registration = this.inputTypes.get(type)!;

    return !!(registration.constructor && registration.component);
  }

  getInputTypeInfo(type: string): InputTypeRegistration | null {
    return this.inputTypes.get(type) || null;
  }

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
    }

    return inputs;
  }

  clone(newOptions: any = {}): InputFactory {
    const clonedFactory = new InputFactory({
      ...this.defaultOptions,
      ...newOptions
    });

    for (const [type, registration] of this.inputTypes.entries()) {
      clonedFactory.inputTypes.set(type, { ...registration });
    }

    if (this.debugMode) {
    }

    return clonedFactory;
  }

  reset(): void {
    this.inputTypes.clear();
    this.registerDefaultInputTypes();
    if (this.debugMode) {
    }
  }

  private registerDefaultInputTypes(): void {
    this.registerBasicInputTypes();
    this.registerStructureTypes();

    if (this.debugMode) {
    }
  }

  private registerBasicInputTypes(): void {
    this.registerPlaceholderTypes(BASIC_INPUT_TYPES);
  }

  private registerStructureTypes(): void {
    this.registerPlaceholderTypes(STRUCTURE_TYPES);
  }

  private registerPlaceholderTypes(types: string[]): void {
    for (const type of types) {
      // Register with placeholder components until real components are wired up
      this.registerInputType(type, this.createPlaceholderComponent(type), this.createDefaultConstructor(type));
    }
  }

  private createDefaultConstructor(type: string): InputConstructor {
    // The class resolves this factory (possibly scoped) plugin registry lazily.
    return createDefaultInputClass(() => this.registry);
  }

  private createDefaultValidator(type: string): (schema: TBaseFormInputSchema) => boolean {
    return createDefaultValidator(type);
  }

  private createPlaceholderComponent(type: string): VueComponent {
    return createPlaceholderComponent(type);
  }

  getRegisteredTypes(): Record<string, InputTypeRegistration> {
    const types: Record<string, InputTypeRegistration> = {};

    for (const [type, registration] of this.inputTypes.entries()) {
      types[type] = registration;
    }

    return types;
  }

  logRegisteredTypes(): void {
    if (this.debugMode) {
    }
  }
}

export function createInputFactory(options: any = {}): InputFactory {
  return new InputFactory(options);
}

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

export type { InputConstructor, VueComponent, InputTypeRegistration };
