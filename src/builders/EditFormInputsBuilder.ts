import { TBaseFormInputSchema } from '../types/index';
import { InputFactory } from '../core/InputFactory';
import { ValidationEngine } from '../core/ValidationEngine';
import { UIAdapter } from '../adapters/index';
import { cloneDeep } from '../utils/object';

export interface BuilderOptions {
  language?: string;
  isMultiLang?: boolean;
  isFlatten?: boolean;
  uiAdapter?: UIAdapter;
  validationEngine?: ValidationEngine;
}

export class EditFormInputsBuilder {
  private inputFactory: InputFactory;
  private validationEngine: ValidationEngine;
  private options: BuilderOptions;
  private uiAdapter?: UIAdapter;

  constructor(options: BuilderOptions = {}) {
    this.options = {
      language: 'en',
      isMultiLang: false,
      isFlatten: false,
      ...options
    };

    this.inputFactory = new InputFactory();
    this.validationEngine = options.validationEngine || new ValidationEngine();
    this.uiAdapter = options.uiAdapter;
  }

  setLanguage(language: string, isMultiLang = false): this {
    this.options.language = language;
    this.options.isMultiLang = isMultiLang;

    return this;
  }

  setOptions(options: BuilderOptions): this {
    this.options = { ...this.options, ...options };

    return this;
  }

  setUIAdapter(adapter: UIAdapter): this {
    this.uiAdapter = adapter;

    return this;
  }

  buildFromSchema(schema: TBaseFormInputSchema[]): any[] {
    const normalizedSchema = cloneDeep(schema || []);

    if (!Array.isArray(normalizedSchema)) {
      throw new Error('Schema must be an array');
    }

    const inputs = [];

    for (const inputSchema of normalizedSchema) {
      try {
        const input = this.buildInput(inputSchema);

        if (input) {
          inputs.push(input);
        }
      } catch (error) {
        console.error('Error building input:', error, inputSchema);
      }
    }

    if (this.options.isFlatten) {
      return inputs.flatMap((input: any) =>
        input.hasStructure && input.hasStructure() ? input.getStructure() : input
      );
    }

    return inputs;
  }

  buildInput(schema: TBaseFormInputSchema): any {
    const safeSchema = cloneDeep(schema);

    this.validateSchema(safeSchema);

    const input = this.inputFactory.createInputSync(safeSchema);

    if (!input) {
      throw new Error(`Failed to create input for type: ${safeSchema.type}`);
    }

    const inputAny = input as any;

    // Set basic properties defensively (some inputs may not implement setters)
    if (safeSchema.key && inputAny.setKey) {
      inputAny.setKey(safeSchema.key);
    }

    if (safeSchema.label && inputAny.setLabel) {
      inputAny.setLabel(safeSchema.label);
    }

    if (safeSchema.value !== undefined && inputAny.setValue) {
      inputAny.setValue(safeSchema.value);
    }

    if (safeSchema.rules && inputAny.setRules) {
      inputAny.setRules(safeSchema.rules);
    }

    if (safeSchema.options && inputAny.setOptions) {
      inputAny.setOptions(safeSchema.options);
    }

    if (safeSchema.inputs && Array.isArray(safeSchema.inputs)) {
      const nestedInputs = this.buildFromSchema(safeSchema.inputs);

      if (inputAny.setInputs) {
        inputAny.setInputs(nestedInputs);
      }
    }

    if (this.uiAdapter && inputAny.applyUIAdapter) {
      inputAny.applyUIAdapter(this.uiAdapter);
    }

    return input;
  }

  extractValues(oldData: Record<string, any> = {}): Record<string, any> {
    const result: Record<string, any> = {};

    const mergeValue = (key: string | number | undefined, value: any) => {
      if (key !== undefined && key !== null) {
        const stringKey = typeof key === 'string' ? key : String(key);

        result[stringKey] = cloneDeep(value);
      } else {
        Object.assign(result, cloneDeep(value));
      }
    };

    const walk = (schemas: TBaseFormInputSchema[], data: Record<string, any>) => {
      for (const s of schemas) {
        const currentData = data && s.key ? data[s.key as string] : data;

        if (s.inputs && Array.isArray(s.inputs)) {
          const sub = {} as Record<string, any>;

          walk(s.inputs, currentData || {});
          mergeValue(s.key, sub);
        } else {
          mergeValue(s.key, currentData !== undefined ? currentData : s.value);
        }
      }
    };

    walk(Array.isArray((this as any).schema) ? (this as any).schema : [], oldData);

    return result;
  }

  private extractValuesFromInputs(inputs: any[], data: Record<string, any>): Record<string, any> {
    const result: Record<string, any> = { ...data };

    const mergeValue = (key: string | number | undefined, value: any) => {
      if (key === undefined || key === null) {
        return;
      }

      const stringKey = typeof key === 'string' ? key : String(key);

      if (value !== undefined) {
        result[stringKey] = value;
      }
    };

    const walk = (items: any[], currentData: any) => {
      for (const s of items) {
        if (s.hasStructure && s.hasStructure()) {
          walk(s.getStructure(), currentData);
        } else if (s.hasTabs && s.hasTabs()) {
          const tabs = s.getTabs() || [];

          for (const tab of tabs) {
            walk(tab.structure, currentData);
          }
        } else if (s.hasColumns && s.hasColumns()) {
          const columns = s.getColumns() || [];

          for (const col of columns) {
            walk(col, currentData);
          }
        } else if (s.hasInputs && s.hasInputs()) {
          const sub = {} as Record<string, any>;

          walk(s.getInputs(), currentData || {});
          mergeValue(typeof s.key === 'string' ? s.key : String(s.key), sub);
        } else {
          mergeValue(
            typeof s.key === 'string' ? s.key : String(s.key),
            currentData !== undefined ? currentData : s.value
          );
        }
      }
    };

    walk(inputs, data);

    return result;
  }

  validateSchema(schema: TBaseFormInputSchema): boolean {
    if (!schema || typeof schema !== 'object') {
      throw new Error('Schema must be an object');
    }

    if (!schema.type) {
      throw new Error('Schema must have a type property');
    }

    if (schema.inputs) {
      if (!Array.isArray(schema.inputs)) {
        throw new Error('Schema inputs must be an array');
      }

      for (const nestedSchema of schema.inputs) {
        this.validateSchema(nestedSchema);
      }
    }

    return true;
  }

  clone(): EditFormInputsBuilder {
    return new EditFormInputsBuilder({ ...this.options });
  }

  reset(): this {
    this.options = {
      language: 'en',
      isMultiLang: false,
      isFlatten: false
    };

    return this;
  }

  getOptions(): BuilderOptions {
    return { ...this.options };
  }

  // The option the built inputs are produced with; `getOptions()` only covers the object surface,
  // and a caller reading the default from the factory needs a typed single-value accessor.
  getFlatten(): boolean {
    return this.options.isFlatten;
  }

  getInputFactory(): InputFactory {
    return this.inputFactory;
  }

  getValidationEngine(): ValidationEngine {
    return this.validationEngine;
  }

  getUIAdapter(): UIAdapter | undefined {
    return this.uiAdapter;
  }

  static create(options: BuilderOptions = {}): EditFormInputsBuilder {
    return new EditFormInputsBuilder(options);
  }

  createTextInput(key: string, label: string, value = ''): TBaseFormInputSchema {
    return {
      type: 'text',
      key,
      label,
      value
    };
  }

  createSelectInput(key: string, label: string, options: any[], value: any = null): TBaseFormInputSchema {
    return {
      type: 'select',
      key,
      label,
      value,
      options: { items: options }
    };
  }

  createCheckboxInput(key: string, label: string, value = false): TBaseFormInputSchema {
    return {
      type: 'checkbox',
      key,
      label,
      value
    };
  }

  createNumberInput(key: string, label: string, value = 0): TBaseFormInputSchema {
    return {
      type: 'number',
      key,
      label,
      value
    };
  }

  createTextareaInput(key: string, label: string, value = ''): TBaseFormInputSchema {
    return {
      type: 'textarea',
      key,
      label,
      value
    };
  }

  createColumnsStructure(columns: { size: number; inputs: TBaseFormInputSchema[] }[]): TBaseFormInputSchema {
    return {
      type: 'columns',
      inputs: columns.map(col => ({
        type: 'column',
        options: { size: col.size },
        inputs: col.inputs
      }))
    };
  }

  createTabsStructure(tabs: { title: string; inputs: TBaseFormInputSchema[] }[]): TBaseFormInputSchema {
    return {
      type: 'tabs',
      inputs: tabs.map(tab => ({
        type: 'tab',
        label: tab.title,
        inputs: tab.inputs
      }))
    };
  }

  createSectionStructure(title: string, inputs: TBaseFormInputSchema[]): TBaseFormInputSchema {
    return {
      type: 'section',
      label: title,
      inputs
    };
  }
}
