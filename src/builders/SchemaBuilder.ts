import { TBaseFormInputSchema } from '../types/index';
import { ISchemaBuilder } from '../types/interfaces';
import { InputBuilder } from './InputBuilder';
import { EditFormInputsBuilder } from './EditFormInputsBuilder';

export interface SchemaBuilderOptions {
  language?: string;
  isMultiLang?: boolean;
  isFlatten?: boolean;
  validateOnBuild?: boolean;
}

export class SchemaBuilder implements ISchemaBuilder {
  private inputs: TBaseFormInputSchema[];
  private options: SchemaBuilderOptions;
  private editFormInputsBuilder: EditFormInputsBuilder;

  constructor(options: SchemaBuilderOptions = {}) {
    this.inputs = [];
    this.options = {
      language: 'en',
      isMultiLang: false,
      isFlatten: false,
      validateOnBuild: true,
      ...options
    };
    this.editFormInputsBuilder = new EditFormInputsBuilder(this.options);
  }

  addInput(input: TBaseFormInputSchema | InputBuilder): this {
    if (input instanceof InputBuilder) {
      this.inputs.push(input.toSchema());
    } else {
      this.inputs.push(input);
    }

    return this;
  }

  addInputs(inputs: (TBaseFormInputSchema | InputBuilder)[]): this {
    inputs.forEach(input => this.addInput(input));

    return this;
  }

  insertInput(index: number, input: TBaseFormInputSchema | InputBuilder): this {
    const schema = input instanceof InputBuilder ? input.toSchema() : input;

    this.inputs.splice(index, 0, schema);

    return this;
  }

  removeInput(index: number): this {
    if (index >= 0 && index < this.inputs.length) {
      this.inputs.splice(index, 1);
    }

    return this;
  }

  removeInputByKey(key: string): this {
    const index = this.inputs.findIndex(input => input.key === key);

    if (index !== -1) {
      this.inputs.splice(index, 1);
    }

    return this;
  }

  updateInput(index: number, input: TBaseFormInputSchema | InputBuilder): this {
    if (index >= 0 && index < this.inputs.length) {
      const schema = input instanceof InputBuilder ? input.toSchema() : input;

      this.inputs[index] = schema;
    }

    return this;
  }

  updateInputByKey(key: string, input: TBaseFormInputSchema | InputBuilder): this {
    const index = this.inputs.findIndex(inp => inp.key === key);

    if (index !== -1) {
      const schema = input instanceof InputBuilder ? input.toSchema() : input;

      this.inputs[index] = schema;
    }

    return this;
  }

  clear(): this {
    this.inputs = [];

    return this;
  }

  addText(key: string, label?: string, value?: string): this {
    return this.addInput(
      InputBuilder.text(key)
        .setLabel(label || '')
        .setValue(value || '')
    );
  }

  addEmail(key: string, label?: string, value?: string): this {
    return this.addInput(
      InputBuilder.email(key)
        .setLabel(label || '')
        .setValue(value || '')
        .email()
    );
  }

  addPassword(key: string, label?: string): this {
    return this.addInput(
      InputBuilder.password(key)
        .setLabel(label || '')
        .required()
    );
  }

  addNumber(key: string, label?: string, value?: number): this {
    return this.addInput(
      InputBuilder.number(key)
        .setLabel(label || '')
        .setValue(value || 0)
    );
  }

  addTextarea(key: string, label?: string, value?: string, rows?: number): this {
    const builder = InputBuilder.textarea(key)
      .setLabel(label || '')
      .setValue(value || '');

    if (rows) {
      builder.setRows(rows);
    }

    return this.addInput(builder);
  }

  addSelect(key: string, label?: string, items?: any[], value?: any): this {
    const builder = InputBuilder.select(key).setLabel(label || '');

    if (items) {
      builder.setItems(items);
    }

    if (value !== undefined) {
      builder.setValue(value);
    }

    return this.addInput(builder);
  }

  addCheckbox(key: string, label?: string, value?: boolean): this {
    return this.addInput(
      InputBuilder.checkbox(key)
        .setLabel(label || '')
        .setValue(value || false)
    );
  }

  addRange(key: string, label?: string, min?: number, max?: number, value?: number): this {
    const builder = InputBuilder.range(key).setLabel(label || '');

    if (min !== undefined) {
      builder.setMin(min);
    }

    if (max !== undefined) {
      builder.setMax(max);
    }

    if (value !== undefined) {
      builder.setValue(value);
    }

    return this.addInput(builder);
  }

  addDateTime(key: string, label?: string, value?: string): this {
    return this.addInput(
      InputBuilder.datetime(key)
        .setLabel(label || '')
        .setValue(value || '')
    );
  }

  addDate(key: string, label?: string, value?: string): this {
    return this.addInput(
      InputBuilder.date(key)
        .setLabel(label || '')
        .setValue(value || '')
    );
  }

  addTime(key: string, label?: string, value?: string): this {
    return this.addInput(
      InputBuilder.time(key)
        .setLabel(label || '')
        .setValue(value || '')
    );
  }

  addButton(key: string, label?: string, action?: () => void): this {
    const builder = InputBuilder.button(key).setLabel(label || '');

    if (action) {
      builder.setAction(action);
    }

    return this.addInput(builder);
  }

  addImage(key: string, label?: string, mode: 'url' | 'upload' | 'both' = 'url'): this {
    return this.addInput(InputBuilder.image(key, label, mode));
  }

  addSelectSearch(key: string, label?: string, options: any[] = [], multi = false): this {
    return this.addInput(InputBuilder.selectSearch(key, label, options, multi));
  }

  addCompactList(key: string, label?: string, itemSchema: any[] = []): this {
    return this.addInput(InputBuilder.compactList(key, label, itemSchema));
  }

  addSection(label: string, callback: (builder: SchemaBuilder) => void): this {
    const sectionBuilder = new SchemaBuilder(this.options);

    callback(sectionBuilder);

    const sectionSchema: TBaseFormInputSchema = {
      type: 'section',
      label,
      inputs: sectionBuilder.toSchema()
    };

    return this.addInput(sectionSchema);
  }

  addCollapsibleSection(label: string, collapsed: boolean, callback: (builder: SchemaBuilder) => void): this {
    const sectionBuilder = new SchemaBuilder(this.options);

    callback(sectionBuilder);

    const sectionSchema: TBaseFormInputSchema = {
      type: 'section',
      label,
      options: { collapsed, collapsible: true },
      inputs: sectionBuilder.toSchema()
    };

    return this.addInput(sectionSchema);
  }

  addColumns(callback: (builder: ColumnsBuilder) => void): this {
    const columnsBuilder = new ColumnsBuilder(this.options);

    callback(columnsBuilder);

    return this.addInput(columnsBuilder.toSchema());
  }

  addTabs(callback: (builder: TabsBuilder) => void): this {
    const tabsBuilder = new TabsBuilder(this.options);

    callback(tabsBuilder);

    return this.addInput(tabsBuilder.toSchema());
  }

  addConditionalInput(
    condition: string | (() => void),
    input: TBaseFormInputSchema | InputBuilder,
    elseInput?: TBaseFormInputSchema | InputBuilder
  ): this {
    const schema = input instanceof InputBuilder ? input.toSchema() : input;

    schema.condition = typeof condition === 'object' ? (condition as any) : { show: condition };
    this.addInput(schema);

    if (elseInput) {
      const elseSchema = elseInput instanceof InputBuilder ? elseInput.toSchema() : elseInput;

      elseSchema.condition = typeof condition === 'object' ? (condition as any) : { hide: condition };
      this.addInput(elseSchema);
    }

    return this;
  }

  addRequired(key: string, label: string, type = 'text'): this {
    return this.addInput(new InputBuilder(type).setKey(key).setLabel(label).required());
  }

  addOptional(key: string, label: string, type = 'text'): this {
    return this.addInput(new InputBuilder(type).setKey(key).setLabel(label));
  }

  addMultiLangText(key: string, labels: Record<string, string>, values?: Record<string, string>): this {
    const builder = InputBuilder.text(key).setMultiLang(true);

    Object.keys(labels).forEach(lang => {
      builder.setLangLabel(lang, labels[lang]);
      if (values && values[lang]) {
        builder.setLangValue(lang, values[lang]);
      }
    });

    return this.addInput(builder);
  }

  addMultiLangTextarea(key: string, labels: Record<string, string>, values?: Record<string, string>): this {
    const builder = InputBuilder.textarea(key).setMultiLang(true);

    Object.keys(labels).forEach(lang => {
      builder.setLangLabel(lang, labels[lang]);
      if (values && values[lang]) {
        builder.setLangValue(lang, values[lang]);
      }
    });

    return this.addInput(builder);
  }

  findInput(key: string): TBaseFormInputSchema | undefined {
    return this.inputs.find(input => input.key === key);
  }

  findInputIndex(key: string): number {
    return this.inputs.findIndex(input => input.key === key);
  }

  hasInput(key: string): boolean {
    return this.findInput(key) !== undefined;
  }

  getInputCount(): number {
    return this.inputs.length;
  }

  getInputs(): TBaseFormInputSchema[] {
    return [...this.inputs];
  }

  setOptions(options: SchemaBuilderOptions): this {
    this.options = { ...this.options, ...options };
    this.editFormInputsBuilder.setOptions(this.options);

    return this;
  }

  setLanguage(language: string, isMultiLang = false): this {
    this.options.language = language;
    this.options.isMultiLang = isMultiLang;
    this.editFormInputsBuilder.setLanguage(language, isMultiLang);

    return this;
  }

  setFlatten(isFlatten: boolean): this {
    this.options.isFlatten = isFlatten;

    return this;
  }

  // The option the built inputs are produced with, readable without building them.
  getFlatten(): boolean {
    return this.options.isFlatten;
  }

  toSchema(): TBaseFormInputSchema[] {
    return [...this.inputs];
  }

  build(): TBaseFormInputSchema[] {
    if (this.options.validateOnBuild) {
      this.validate();
    }

    return this.toSchema();
  }

  validate(): boolean {
    for (let i = 0; i < this.inputs.length; i++) {
      const input = this.inputs[i];

      if (!input.type) {
        throw new Error(`Input at index ${i} must have a type`);
      }

      if (input.key && typeof input.key !== 'string') {
        throw new Error(`Input key at index ${i} must be a string`);
      }

      if (input.key) {
        const duplicates = this.inputs.filter(inp => inp.key === input.key);

        if (duplicates.length > 1) {
          throw new Error(`Duplicate key found: ${input.key}`);
        }
      }
    }

    return true;
  }

  clone(): SchemaBuilder {
    const cloned = new SchemaBuilder({ ...this.options });

    cloned.inputs = JSON.parse(JSON.stringify(this.inputs));

    return cloned;
  }

  reset(): this {
    this.inputs = [];

    return this;
  }

  static create(options: SchemaBuilderOptions = {}): SchemaBuilder {
    return new SchemaBuilder(options);
  }

  static createForLanguage(language: string, isMultiLang = true): SchemaBuilder {
    return new SchemaBuilder({ language, isMultiLang });
  }

  static createFlattened(): SchemaBuilder {
    return new SchemaBuilder({ isFlatten: true });
  }

  static createStructured(): SchemaBuilder {
    return new SchemaBuilder({ isFlatten: false });
  }
}

export class ColumnsBuilder {
  private columns: TBaseFormInputSchema[];
  private options: SchemaBuilderOptions;

  constructor(options: SchemaBuilderOptions = {}) {
    this.columns = [];
    this.options = options;
  }

  addColumn(size: number, callback: (builder: SchemaBuilder) => void): this {
    const columnBuilder = new SchemaBuilder(this.options);

    callback(columnBuilder);

    const columnSchema: TBaseFormInputSchema = {
      type: 'column',
      options: { size },
      inputs: columnBuilder.toSchema()
    };

    this.columns.push(columnSchema);

    return this;
  }

  addResponsiveColumn(sizes: Record<string, number>, callback: (builder: SchemaBuilder) => void): this {
    const columnBuilder = new SchemaBuilder(this.options);

    callback(columnBuilder);

    const columnSchema: TBaseFormInputSchema = {
      type: 'column',
      options: { size: sizes },
      inputs: columnBuilder.toSchema()
    };

    this.columns.push(columnSchema);

    return this;
  }

  toSchema(): TBaseFormInputSchema {
    return {
      type: 'columns',
      inputs: this.columns
    };
  }
}

export class TabsBuilder {
  private tabs: TBaseFormInputSchema[];
  private options: SchemaBuilderOptions;
  private tabOptions: Record<string, any>;

  constructor(options: SchemaBuilderOptions = {}) {
    this.tabs = [];
    this.options = options;
    this.tabOptions = {};
  }

  addTab(title: string, callback: (builder: SchemaBuilder) => void, options?: Record<string, any>): this {
    const tabBuilder = new SchemaBuilder(this.options);

    callback(tabBuilder);

    const tabSchema: TBaseFormInputSchema = {
      type: 'tab',
      label: title,
      options: options || {},
      inputs: tabBuilder.toSchema()
    };

    this.tabs.push(tabSchema);

    return this;
  }

  addClosableTab(title: string, callback: (builder: SchemaBuilder) => void): this {
    return this.addTab(title, callback, { closeable: true });
  }

  addDisabledTab(title: string, callback: (builder: SchemaBuilder) => void): this {
    return this.addTab(title, callback, { disabled: true });
  }

  setVariant(variant: 'tabs' | 'pills'): this {
    this.tabOptions.variant = variant;

    return this;
  }

  setDefaultActiveTab(index: number): this {
    this.tabOptions.defaultActiveTab = index;

    return this;
  }

  setLazyLoad(lazyLoad: boolean): this {
    this.tabOptions.lazyLoad = lazyLoad;

    return this;
  }

  setFade(fade: boolean): this {
    this.tabOptions.fade = fade;

    return this;
  }

  toSchema(): TBaseFormInputSchema {
    return {
      type: 'tabs',
      options: this.tabOptions,
      inputs: this.tabs
    };
  }
}
