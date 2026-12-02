import type * as Vue from 'vue';
import { DeepLevel, InputKey, InputValue, ValidationRule, ComponentOptions } from './index';
import type { LoggerOptions } from '../utils/Logger';
import type { RuleInput } from '../core/ruleParser';
import type { SchemaValidationResult } from '../schema/validateSchema';
import type { ServerErrorAdapter } from '../utils/serverErrors';
import type { InputPlugin, PluginRegistry } from '../core/PluginRegistry';
import type { FormStoreState } from '../core/FormStore';
import type { createInputAccessors } from '../composables/internal/inputAccessors';
import type { createErrorApi } from '../composables/internal/errorApi';
import type { createLanguageApi } from '../composables/internal/languageApi';
import type {
  FormLock,
  FieldMeta,
  FormStateChild,
  FormValidationResult
} from '../composables/internal/formStateController';

export type { FormLock, FieldMeta, FormStateChild, FormValidationResult };

export interface UIAdapter {
  name: string;
  description: string;
  version: string;
  components: {
    text?: Vue.Component;
    number?: Vue.Component;
    email?: Vue.Component;
    password?: Vue.Component;
    textarea?: Vue.Component;
    select?: Vue.Component;
    radio?: Vue.Component;
    checkbox?: Vue.Component;
    time?: Vue.Component;
    date?: Vue.Component;
    'rich-text'?: Vue.Component;
    map?: Vue.Component;
    autocomplete?: Vue.Component;
    tags?: Vue.Component;
  };
}

/** One choice of a select-like field (select, radio, checkbox group, ...). `text` is read as `label`. */
export interface ChoiceOption {
  value: InputValue;
  label?: string | Record<string, string>;
  text?: string;
  html?: string;
  disabled?: boolean;
}

/**
 * A condition on the form data, in any of the forms `visible` takes:
 *  - a boolean;
 *  - an expression string evaluated against the form data (`"role === 'admin' && age > 18"`);
 *  - a map `{ fieldKey: rule | rule[] }` (all keys must match, the rules of one key are OR);
 *  - a function `(data) => boolean`.
 */
export type FieldCondition = boolean | string | Record<string, unknown> | ((data: Record<string, any>) => boolean);

export interface TBaseFormInputSchema {
  type?: string;
  identifier?: string;
  key?: InputKey;
  label?: string | Record<string, string>;
  placeholder?: string | Record<string, string>;
  /** Help text under the field. */
  description?: string | Record<string, string>;
  helpText?: string;
  value?: InputValue;
  default?: InputValue;
  /** `true`, or a condition on the form data (see `FieldCondition`): the field is required (marker, aria, `required` rule) while it holds. */
  required?: FieldCondition;
  /** `true`, or a condition on the form data: the field is disabled while it holds. */
  disabled?: FieldCondition;
  /** `true`, or a condition on the form data: the field is read-only while it holds. */
  readonly?: FieldCondition;
  /** A condition on the form data: the field is shown while it holds (a hidden field is not validated). */
  visible?: FieldCondition;
  /** `true` hides the field (the same as `visible: false`). */
  hidden?: boolean;
  multiLang?: boolean;
  currentLanguage?: string;
  availableLanguages?: string[];
  languageSelectorPosition?: string;
  /** Attributes for the native element of the input (`aria-*`, `data-*`, `maxlength`, ...). */
  props?: Record<string, string | number | boolean>;

  inputs?: TBaseFormInputSchema[];
  /** Validation rules: a Laravel-style string, an array of strings / rule objects / functions, or one of them. */
  rules?: RuleInput;
  /** An object: settings of the input component. An array (select-like fields): the choices, the same as `items`. */
  options?: Record<string, any> | ChoiceOption[];

  structure?: TBaseFormInputSchema[];
  validation?: ValidationRule[];

  class?: string | string[];
  style?: Record<string, string | number>;

  // HTML attributes: another name of `props`
  attributes?: Record<string, string | number | boolean>;

  columns?: TBaseFormInputSchema[][];
  // Column width shorthand, read via InputFactory.getOption('size', …) backward-compat
  // fallback (checks `options.size` first, then this direct-on-schema value). Some
  // structural schemas (e.g. Panel) use a named-size string ('small'/'medium'/'large').
  size?: number | string | Record<string, number>;
  tabs?: Array<{
    key: string;
    label: string | Record<string, string>;
    structure: TBaseFormInputSchema[];
  }>;
  // List structure: nested item template. For select-like inputs (select/combobox/
  // select-search/radio/checkbox-group/button-toggle-group/tags), also accepts the
  // legacy object-map form `{value: label}` — SchemaParser.normalizeSchema() converts
  // it to the array form at parse time (see selectTypes normalization).
  items?: TBaseFormInputSchema | TBaseFormInputSchema[] | Record<string, string>;

  condition?:
    | {
        field: string;
        operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater' | 'less';
        value: InputValue;
      }
    | {
        show?: FieldCondition;
        hide?: FieldCondition;
      };

  meta?: Record<string, unknown>;
}

export interface IBaseEditFormInput {
  getType(): string;
  getKey(): InputKey;
  getLabel(): string;
  getPlaceholder(): string;
  getValue(): InputValue;
  getDefault(): InputValue;

  isRequired(): boolean;
  isDisabled(): boolean;
  isReadonly(): boolean;
  isHidden(): boolean;
  isFlatten(): boolean;

  getOptions?(): Array<{ value: InputValue; label: string; disabled?: boolean }>;
  hasOptions?(): boolean;

  getValidationRules(): ValidationRule[];
  validate(value: InputValue): { valid: boolean; errors: string[] };

  getStructure(): IBaseEditFormInput[];
  hasStructure(): boolean;
  getColumns(): IBaseEditFormInput[][];
  hasColumns(): boolean;
  getTabs(): Array<{ key: string; label: string; structure: IBaseEditFormInput[] }>;
  hasTabs(): boolean;

  getCondition(): TBaseFormInputSchema['condition'] | undefined;
  hasCondition(): boolean;
  checkCondition(data: Record<string, InputValue>): boolean;

  toObject(): TBaseFormInputSchema;
  clone(): IBaseEditFormInput;

  getClass(): string | string[];
  getStyle(): Record<string, string | number>;
  getAttributes(): Record<string, string | number | boolean>;

  getMeta(): Record<string, unknown>;
  setMeta(key: string, value: unknown): void;

  getComponent(): Promise<Record<string, unknown>> | string | Record<string, unknown>;

  applyUIAdapter?(adapter: UIAdapter): void;

  isStructure(): boolean;
}

export interface IEditFormInputOptions extends ComponentOptions {
  showLabel?: boolean;
  showPlaceholder?: boolean;
  showValidation?: boolean;
  showDescription?: boolean;

  dateFormat?: string;
  numberFormat?: {
    decimals?: number;
    separator?: string;
    delimiter?: string;
  };

  fileTypes?: string[];
  maxFileSize?: number;
  multiple?: boolean;

  minLength?: number;
  maxLength?: number;
  rows?: number;

  min?: number;
  max?: number;
  step?: number;
}

export interface IBaseStructureComponent {
  getType(): string;
  getDeepLevel(): DeepLevel;
  getInputs(): IBaseEditFormInput[];
  getData(): Record<string, InputValue>;

  updateData(data: Record<string, InputValue>): void;
  readInputs(): Promise<void>;
  validateInputs(): { valid: boolean; errors: Record<string, string[]> };
  resetInputs(): void;

  isLoading(): boolean;
  isInitializing(): boolean;
  isMounting(): boolean;

  onInput(value: InputValue, input: IBaseEditFormInput, index?: number): void;
  onInputBase(data: Record<string, InputValue>, input: IBaseEditFormInput, index?: number): void;

  getInputKey(input: IBaseEditFormInput, index?: number): InputKey;
  updateOldData(): void;
}

export interface IEditFormInputsBuilder {
  setLanguage(language: string, isMultiLang?: boolean): IEditFormInputsBuilder;
  setOptions(options: ComponentOptions): IEditFormInputsBuilder;
  setUIAdapter(adapter: UIAdapter): IEditFormInputsBuilder;

  buildFromSchema(schema: TBaseFormInputSchema[]): IBaseEditFormInput[];
  buildInput(schema: TBaseFormInputSchema): IBaseEditFormInput;

  validateSchema(schema: TBaseFormInputSchema[]): { valid: boolean; errors: string[] };

  clone(): IEditFormInputsBuilder;
  reset(): IEditFormInputsBuilder;
}

export interface IInputBuilder {
  setKey(key: InputKey): IInputBuilder;
  setLabel(label: string): IInputBuilder;
  setValue(value: InputValue): IInputBuilder;
  setRules(rules: any[]): IInputBuilder;
  setOptions(options: any): IInputBuilder;
  setValidation(rules: any[]): IInputBuilder;
  toSchema(): TBaseFormInputSchema;
}

export interface ISchemaBuilder {
  addInput(input: TBaseFormInputSchema | IInputBuilder): ISchemaBuilder;
  addInputs(inputs: Array<TBaseFormInputSchema | IInputBuilder>): ISchemaBuilder;
  build(): TBaseFormInputSchema[];
}

export interface IInputFactory {
  registerInputType(type: string, component: Record<string, unknown>): void;
  unregisterInputType(type: string): void;
  hasInputType(type: string): boolean;
  getInputTypes(): string[];

  createInput(schema: TBaseFormInputSchema): IBaseEditFormInput;
  createInputComponent(type: string, props: Record<string, unknown>): Record<string, unknown>;

  validateInputType(type: string): boolean;
}

export interface IValidationEngine {
  registerRule(
    name: string,
    validator: (value: InputValue, params?: Array<string | number | boolean | null | undefined>) => boolean,
    message?: string
  ): void;
  unregisterRule(name: string): void;
  hasRule(name: string): boolean;
  getRules(): string[];

  validateValue(value: InputValue, rules: ValidationRule[]): Promise<{ valid: boolean; errors: string[] }>;
  validateInput(input: IBaseEditFormInput, value: InputValue): Promise<{ valid: boolean; errors: string[] }>;
  validateForm(
    inputs: IBaseEditFormInput[],
    data: Record<string, InputValue>
  ): Promise<{ valid: boolean; errors: Record<string, string[]> }>;

  setMessage(rule: string, message: string): void;
  getMessage(rule: string, params?: Array<string | number | boolean | null | undefined>): string;
}

export interface IFormStore {
  state: {
    data: Record<string, InputValue>;
    inputs: IBaseEditFormInput[];
    isLoading: boolean;
    errors: Record<string, string[]>;
  };

  setData(data: Record<string, InputValue>): void;
  updateData(key: string, value: InputValue): void;
  setInputs(inputs: IBaseEditFormInput[]): void;
  setLoading(loading: boolean): void;
  setErrors(errors: Record<string, string[]>): void;

  getData(): Record<string, InputValue>;
  getInputs(): IBaseEditFormInput[];
  isLoading(): boolean;
  getErrors(): Record<string, string[]>;

  validateForm(): Promise<{ valid: boolean; errors: Record<string, string[]> }>;
  resetForm(): void;

  subscribe(callback: (state: IFormStore['state']) => void): () => void;
}

export type IPluginRegistry = PluginRegistry;
export type IInputPlugin = InputPlugin;

export interface UseEditFormInputsOptions extends ComponentOptions {
  initialData?: Record<string, any>;
  initialSchema?: TBaseFormInputSchema[];
  /**
   * Reads the server's validation errors for `setErrors(error)`: `(error) => { fieldPath: string[] } | null` (`null` = not a
   * validation error), or a list of them (the first that answers wins). Default: `laravelErrors`; also exported: `jsonApiErrors`,
   * `problemDetailsErrors`, `issuesErrors`.
   */
  errorAdapter?: ServerErrorAdapter | ServerErrorAdapter[];
  /** Rules of this form by name: `(value, params, ctx) => true | string | Promise<true | string>` (a string is the failure message). */
  rules?: Record<string, import('../core/ValidationEngine').FormRule>;
  autoValidate?: boolean;

  schemaParser?: {
    language?: string;
    isMultiLang?: boolean;
    strictMode?: boolean;
    allowUnknownTypes?: boolean;
  };

  validation?: {
    enabled?: boolean;
    validateOnChange?: boolean;
    validateOnBlur?: boolean;
    debounceDelay?: number;
    /**
     * Which errors the form shows: `'touched'` (default) waits for blur, validate()/submit() or a
     * server error; `'always'` shows every error at once. Validation itself always runs.
     */
    showErrors?: 'touched' | 'always';
    /** What an unknown rule name does: 'warn' (default: a dev warning once per name, the value passes), 'error' (the field is invalid), 'ignore'. */
    unknownRule?: 'warn' | 'error' | 'ignore';
  };

  ui?: {
    adapter?: string;
    theme?: string;
  };

  logging?: LoggerOptions;

  onDataChange?: (data: Record<string, any>) => void;
  onValidationChange?: (isValid: boolean, errors: Record<string, string[]>) => void;
  onSchemaChange?: (schema: TBaseFormInputSchema[]) => void;
  onError?: (error: Error) => void;

  /** Read reactively: the form-level disabled/readonly/busy flags. */
  lock?: () => Partial<FormLock>;
  /** submit() found the form valid: the data to save (EditFormInputs emits `submit`). */
  onSubmit?: (data: Record<string, any>) => void;
  /** submit() found the form invalid (EditFormInputs emits `invalid`). */
  onInvalid?: (errors: Record<string, string[]>) => void;
  /** The element focusFirstInvalid() searches when called without a root. */
  getRootElement?: () => Element | null;
  /** The component of each built-in field type, by name: the lazy ones among them start loading as soon as the schema is known. */
  builtInComponents?: Record<string, unknown>;
  /** The root form's data: a nested form's `visible` conditions may name a field outside its own slice. */
  getAllFormData?: () => Record<string, any> | null | undefined;
  /** The id of this form instance (unique per form and per List row, stable across SSR): part of every field id. */
  getFormUid?: () => string | undefined;
  /** The form languages (codes); a nested form inherits its parent's. `required:all` checks them and names the missing ones. */
  getLangList?: () => string[] | null | undefined;
  /**
   * How this form relates to languages: `'form'` (a multilingual form, or one nested in it: one language, chosen by
   * the form selector; fields only show a mark), `'field'` (an ordinary form: a `multi_lang` field has its own
   * language), `'section'` (below a MultiLangSection: the flag is ignored). Default `'field'`.
   */
  getLangMode?: () => 'form' | 'field' | 'section';
  /** Localizes the validation messages (EditFormInputs forwards its i18n `t`); without it they are English. */
  i18nTranslate?: (key: string, params?: any[]) => string;
}

// useEditFormInputs composable return value (typed `api` object).
// `accessors` / `errorApi` / `langApi` are spread inline into the api object,
// so their members are inherited as-is rather than re-declared.
export interface UseEditFormInputsReturn
  extends
    ReturnType<typeof createInputAccessors>,
    Pick<ReturnType<typeof createErrorApi>, 'hasErrors' | 'getErrorMessage' | 'visibleErrors'>,
    ReturnType<typeof createLanguageApi> {
  isLoading: Vue.Ref<boolean>;
  inputs: Vue.ComputedRef<IBaseEditFormInput[]>;
  data: Vue.ComputedRef<Record<string, InputValue>>;
  currentData: Vue.ComputedRef<Record<string, InputValue>>;
  errors: Vue.ComputedRef<Record<string, string[]>>;
  componentOptions: Vue.ComputedRef<{ isFlatten: boolean; debounceWait: number }>;
  currentLang: Vue.Ref<string>;
  inputLanguages: Vue.Ref<Record<string, string>>;
  isValid: Vue.ComputedRef<boolean>;
  /** True while any field is dirty (derived from fieldMeta). */
  hasChanges: Vue.ComputedRef<boolean>;
  isValidating: Vue.ComputedRef<boolean>;

  /** Mark every field touched, validate this form and its nested forms. */
  validate(): Promise<FormValidationResult>;
  /** validate(); valid -> onSubmit(data), true; invalid -> onInvalid(errors), focus, false. */
  submit(): Promise<boolean>;
  /** Back to the baseline (or to `snapshot`, which becomes the baseline); clears touched/dirty/errors. */
  reset(snapshot?: Record<string, any>): void;
  /** Focus the first field showing an error (document order); true when something got focus. */
  focusFirstInvalid(root?: Element | null): Promise<boolean>;
  fieldMeta: Vue.ComputedRef<Record<string, FieldMeta>>;
  getFieldMeta(key: string): FieldMeta;
  markTouched(key: string | string[]): void;
  isDirty: Vue.ComputedRef<boolean>;
  isTouched: Vue.ComputedRef<boolean>;
  isSubmitting: Vue.ComputedRef<boolean>;
  formLock: Vue.ComputedRef<FormLock>;
  /** A nested form registers here; returns its unregister function. */
  registerChild(child: FormStateChild): () => void;
  /** This form as a nested form of a parent. */
  asChild(isHidden?: () => boolean): FormStateChild;
  /** Internal: run `fn` so this form (and the forms above it) read what arrives as schema defaults (baseline), not as an edit. */
  runAsDefaults(fn: () => void): void;
  /** Internal: the form this one is nested in, for the schema-defaults announcement. */
  setDefaultsParent(parent: { runAsDefaults(fn: () => void): void } | null): void;

  updateData(newData: Record<string, any>): void;
  updateInputData(key: string, value: any): void;
  onInput(value: any, input: any, index: number): void;
  onInputBase(data: any): void;
  syncData(newData: Record<string, any>, options?: { replace?: boolean }): void;

  validateInputs(): Promise<{ valid: boolean; errors: Record<string, string[]> }>;
  validateInput(key: string): Promise<{ valid: boolean; errors: string[] }>;
  /** Validate one field now and write its errors into the form (the display rule is applied separately). */
  validateField(pathOrKey: string): Promise<{ valid: boolean; errors: string[] }>;
  /** The field was left: touched, and validated at once (no debounce). */
  blurField(key: string): void;
  resetValidation(): void;

  setErrors(e: any, ...rest: any[]): boolean;
  unassignedErrors: Vue.ComputedRef<Record<string, string[]>>;
  unassignedMessages: Vue.ComputedRef<string[]>;
  clearErrors(): void;
  setExternalErrors(e: Record<string, any>): void;
  clearExternalErrors(): void;
  clearExternalErrorForInput(key: string): void;

  updateSchema(newSchema: TBaseFormInputSchema[]): Promise<void>;
  /** Whether a field is required now: its `required` flag, or its condition against the current form data. */
  isFieldRequired(input: IBaseEditFormInput): boolean;
  /** Check a schema against what this form knows (its input types, its rules); see `validateSchema`. */
  checkSchema(schema: unknown): SchemaValidationResult;

  isStructureInput(input: any): boolean;
  getRenderedComponent(input: any): any;
  getAdapterName(): string;
  getInputKey(input: any, index: number, withId?: boolean): string;
  getInputProps(input: any): any;
  getInputData(input: any, index: number): any;
  isVisible(input: any): boolean;

  setFlattenMode(v: boolean): void;
  getDebugInfo(): {
    options: Record<string, any>;
    state: {
      isLoading: boolean;
      isInitializing: boolean;
      isValidating: boolean;
      hasChanges: boolean;
      inputsCount: number;
      dataKeys: string[];
      errorsCount: number;
    };
    store: FormStoreState;
  };
  logDebugInfo(): void;
  destroy(): void;
}
