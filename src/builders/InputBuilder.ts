import _ from 'lodash';
import { TBaseFormInputSchema, InputKey, InputValue } from '../types/index';
import { IInputBuilder, IBaseEditFormInput } from '../types/interfaces';
import { InputFactory } from '../core/InputFactory';
import { ValidationEngine } from '../core/ValidationEngine';

export interface InputBuilderConfig {
  type: string
  key?: string
  label?: string
  value?: any
  options?: Record<string, any>
  rules?: string[]
  conditions?: any
  inputs?: TBaseFormInputSchema[]
  mode?: 'url' | 'upload' | 'both'
  multi?: boolean
  itemSchema?: any[]
}

export class InputBuilder implements IInputBuilder {
  private config: InputBuilderConfig
  private inputFactory: InputFactory
  private validationEngine: ValidationEngine

  constructor(type: string) {
    this.config = { type };
    this.inputFactory = new InputFactory();
    this.validationEngine = new ValidationEngine();
  }

  // Basic property setters
  setKey(key: InputKey): this {
    this.config.key = key as string;

    return this;
  }

  setLabel(label: string): this {
    this.config.label = label;

    return this;
  }

  setValue(value: InputValue): this {
    this.config.value = value;

    return this;
  }

  setOptions(options: Record<string, any>): this {
    this.config.options = { ...this.config.options, ...options };

    return this;
  }

  setOption(key: string, value: unknown): this {
    if (!this.config.options) {
      this.config.options = {};
    }

    this.config.options[key] = value;

    return this;
  }

  // Keep setValidation for interface compatibility
  setValidation(rules: any[]): this {
    return this.setRules(rules as string[]);
  }

  setRules(rules: string[]): this {
    this.config.rules = rules;

    return this;
  }

  addRule(rule: string): this {
    if (!this.config.rules) {
      this.config.rules = [];
    }

    this.config.rules.push(rule);

    return this;
  }

  setConditions(conditions: Record<string, unknown>): this {
    this.config.conditions = conditions;

    return this;
  }

  setInputs(inputs: TBaseFormInputSchema[]): this {
    this.config.inputs = inputs;

    return this;
  }

  addInput(input: TBaseFormInputSchema): this {
    if (!this.config.inputs) {
      this.config.inputs = [];
    }

    this.config.inputs.push(input);

    return this;
  }

  // Text input specific methods
  setPlaceholder(placeholder: string): this {
    return this.setOption('placeholder', placeholder);
  }

  setMinLength(minLength: number): this {
    return this.setOption('minLength', minLength);
  }

  setMaxLength(maxLength: number): this {
    return this.setOption('maxLength', maxLength);
  }

  setPattern(pattern: string): this {
    return this.setOption('pattern', pattern);
  }

  setAutocomplete(autocomplete: string): this {
    return this.setOption('autocomplete', autocomplete);
  }

  // Number input specific methods
  setMin(min: number): this {
    return this.setOption('min', min);
  }

  setMax(max: number): this {
    return this.setOption('max', max);
  }

  setStep(step: number): this {
    return this.setOption('step', step);
  }

  setDecimals(decimals: number): this {
    return this.setOption('decimals', decimals);
  }

  setFormat(format: Record<string, any>): this {
    return this.setOption('format', format);
  }

  // Select input specific methods
  setItems(items: any[]): this {
    return this.setOption('items', items);
  }

  setMultiple(multiple: boolean): this {
    return this.setOption('multiple', multiple);
  }

  setClearable(clearable: boolean): this {
    return this.setOption('clearable', clearable);
  }

  setSearchable(searchable: boolean): this {
    return this.setOption('searchable', searchable);
  }

  // Textarea specific methods
  setRows(rows: number): this {
    return this.setOption('rows', rows);
  }

  setCols(cols: number): this {
    return this.setOption('cols', cols);
  }

  setResize(resize: 'none' | 'both' | 'horizontal' | 'vertical'): this {
    return this.setOption('resize', resize);
  }

  // Checkbox specific methods
  setSwitch(isSwitch: boolean): this {
    return this.setOption('switch', isSwitch);
  }

  // Button specific methods
  setVariant(variant: string): this {
    return this.setOption('variant', variant);
  }

  setSize(size: string): this {
    return this.setOption('size', size);
  }

  setAction(action: () => void): this {
    return this.setOption('action', action);
  }

  setIcon(icon: string): this {
    return this.setOption('icon', icon);
  }

  setIconType(iconType: 'class' | 'svg' | 'text'): this {
    return this.setOption('iconType', iconType);
  }

  setIconPosition(position: 'left' | 'right'): this {
    return this.setOption('iconPosition', position);
  }

  setOutline(outline: boolean): this {
    return this.setOption('outline', outline);
  }

  setBlock(block: boolean): this {
    return this.setOption('block', block);
  }

  setConfirmation(requiresConfirmation: boolean, message?: string): this {
    this.setOption('requiresConfirmation', requiresConfirmation);
    if (message) {
      this.setOption('confirmMessage', message);
    }

    return this;
  }

  // DateTime specific methods
  setDateFormat(format: string): this {
    return this.setOption('format', format);
  }

  setShowIcon(showIcon: boolean): this {
    return this.setOption('showIcon', showIcon);
  }

  setShowFormatHint(showFormatHint: boolean): this {
    return this.setOption('showFormatHint', showFormatHint);
  }

  // Range specific methods
  setShowMinMax(showMinMax: boolean): this {
    return this.setOption('showMinMax', showMinMax);
  }

  setShowCurrentValue(showCurrentValue: boolean): this {
    return this.setOption('showCurrentValue', showCurrentValue);
  }

  setAllowCustomInput(allowCustomInput: boolean): this {
    return this.setOption('allowCustomInput', allowCustomInput);
  }

  // Structure specific methods
  setCollapsed(collapsed: boolean): this {
    return this.setOption('collapsed', collapsed);
  }

  setCollapsible(collapsible: boolean): this {
    return this.setOption('collapsible', collapsible);
  }

  setDefaultCollapsed(defaultCollapsed: boolean): this {
    return this.setOption('defaultCollapsed', defaultCollapsed);
  }

  // Tabs specific methods
  setTabVariant(variant: 'tabs' | 'pills'): this {
    return this.setOption('variant', variant);
  }

  setDefaultActiveTab(index: number): this {
    return this.setOption('defaultActiveTab', index);
  }

  setLazyLoad(lazyLoad: boolean): this {
    return this.setOption('lazyLoad', lazyLoad);
  }

  setFade(fade: boolean): this {
    return this.setOption('fade', fade);
  }

  setJustify(justify: boolean): this {
    return this.setOption('justify', justify);
  }

  setFill(fill: boolean): this {
    return this.setOption('fill', fill);
  }

  // Multi-language methods
  setMultiLang(multiLang: boolean): this {
    return this.setOption('multiLang', multiLang);
  }

  setLangValue(lang: string, value: unknown): this {
    if (!this.config.value || typeof this.config.value !== 'object') {
      this.config.value = {};
    }

    (this.config.value as Record<string, unknown>)[lang] = value;

    return this;
  }

  setLangLabel(lang: string, label: string): this {
    if (typeof this.config.label !== 'object') {
      this.config.label = {} as any;
    }

    (this.config.label as any)[lang] = label;

    return this;
  }

  // Validation methods
  required(): this {
    return this.addRule('required');
  }

  email(): this {
    return this.addRule('email');
  }

  url(): this {
    return this.addRule('url');
  }

  numeric(): this {
    return this.addRule('numeric');
  }

  minValue(min: number): this {
    return this.addRule(`min:${min}`);
  }

  maxValue(max: number): this {
    return this.addRule(`max:${max}`);
  }

  minLen(length: number): this {
    return this.addRule(`min_length:${length}`);
  }

  maxLen(length: number): this {
    return this.addRule(`max_length:${length}`);
  }

  regex(pattern: string): this {
    return this.addRule(`regex:${pattern}`);
  }

  // Conditional methods
  showIf(condition: string | (() => boolean)): this {
    return this.setConditions({ show: condition });
  }

  hideIf(condition: string | (() => boolean)): this {
    return this.setConditions({ hide: condition });
  }

  enableIf(condition: string | (() => boolean)): this {
    return this.setConditions({ enable: condition });
  }

  disableIf(condition: string | (() => boolean)): this {
    return this.setConditions({ disable: condition });
  }

  // Callback methods
  setCallback(callback: () => void): this {
    return this.setOption('callback', callback);
  }

  setTargetCallback(target: string, callback: () => void): this {
    return this.setOption('callback', { target, handler: callback });
  }

  // Build methods
  toSchema(): TBaseFormInputSchema {
    return _.cloneDeep(this.config);
  }

  // Alias for backward compatibility with old builder API
  toObject(): TBaseFormInputSchema {
    return this.toSchema();
  }

  async build(): Promise<IBaseEditFormInput | null> {
    const schema = this.toSchema();

    return await this.inputFactory.createInput(schema);
  }

  clone(): InputBuilder {
    const cloned = new InputBuilder(this.config.type);

    cloned.config = JSON.parse(JSON.stringify(this.config));

    return cloned;
  }

  reset(): this {
    const type = this.config.type;

    this.config = { type };

    return this;
  }

  // Static factory methods
  static text(key?: string): InputBuilder {
    const builder = new InputBuilder('text');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static email(key?: string): InputBuilder {
    const builder = new InputBuilder('email');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static password(key?: string): InputBuilder {
    const builder = new InputBuilder('password');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static number(key?: string): InputBuilder {
    const builder = new InputBuilder('number');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static textarea(key?: string): InputBuilder {
    const builder = new InputBuilder('textarea');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static select(key?: string): InputBuilder {
    const builder = new InputBuilder('select');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static checkbox(key?: string): InputBuilder {
    const builder = new InputBuilder('checkbox');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static range(key?: string): InputBuilder {
    const builder = new InputBuilder('range');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static datetime(key?: string): InputBuilder {
    const builder = new InputBuilder('datetime');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static date(key?: string): InputBuilder {
    const builder = new InputBuilder('date');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static time(key?: string): InputBuilder {
    const builder = new InputBuilder('time');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static button(key?: string): InputBuilder {
    const builder = new InputBuilder('button');

    if (key) {
builder.setKey(key);
}

    return builder;
  }

  static section(label?: string): InputBuilder {
    const builder = new InputBuilder('section');

    if (label) {
builder.setLabel(label);
}

    return builder;
  }

  static columns(): InputBuilder {
    return new InputBuilder('columns');
  }

  static tabs(): InputBuilder {
    return new InputBuilder('tabs');
  }

  static image(key?: string, label?: string, mode: 'url' | 'upload' | 'both' = 'url'): InputBuilder {
    const builder = new InputBuilder('image');

    if (key) {
builder.setKey(key);
}

    if (label) {
builder.setLabel(label);
}

    builder.config.mode = mode;

    return builder;
  }

  static selectSearch(key?: string, label?: string, options: any[] = [], multi = false): InputBuilder {
    const builder = new InputBuilder('select-search');

    if (key) {
builder.setKey(key);
}

    if (label) {
builder.setLabel(label);
}

    if (options.length) {
builder.setItems(options);
}

    if (multi) {
builder.config.multi = true;
}

    return builder;
  }

  static compactList(key?: string, label?: string, itemSchema: any[] = []): InputBuilder {
    const builder = new InputBuilder('compact-list');

    if (key) {
builder.setKey(key);
}

    if (label) {
builder.setLabel(label);
}

    if (itemSchema.length) {
builder.config.itemSchema = itemSchema;
}

    return builder;
  }

  // Utility methods
  getConfig(): InputBuilderConfig {
    return { ...this.config };
  }

  getType(): string {
    return this.config.type;
  }

  getKey(): string | undefined {
    return this.config.key;
  }

  getLabel(): string | undefined {
    return this.config.label;
  }

  getValue(): unknown {
    return this.config.value;
  }

  getOptions(): Record<string, any> | undefined {
    return this.config.options;
  }

  getRules(): string[] | undefined {
    return this.config.rules;
  }
}
