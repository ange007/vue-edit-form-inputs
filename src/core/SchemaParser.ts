import { TBaseFormInputSchema, IBaseEditFormInput } from '../types/interfaces';
import { InputFactory } from './InputFactory';
import { ValidationEngine } from './ValidationEngine';
import { AnyInputSchema } from '../types/input-types';
import { AnyStructureSchema } from '../types/structure-types';
import { parseRules } from './ruleParser';
import { normalizeFieldSchema } from '../schema/contract';
import { getLogger } from '../utils/Logger';

export interface SchemaParserOptions {
  language?: string;
  isMultiLang?: boolean;
  inputFactory?: InputFactory;
  validationEngine?: ValidationEngine;
  strictMode?: boolean;
  allowUnknownTypes?: boolean;
  defaultValues?: Record<string, any>;
  conditionalFields?: boolean;
}

export interface ParseResult {
  inputs: IBaseEditFormInput[];
  errors: string[];
  warnings: string[];
  metadata: {
    totalInputs: number;
    inputTypes: Record<string, number>;
    hasConditionalFields: boolean;
    hasValidation: boolean;
    languages: string[];
  };
}

// Entries the parser cannot turn into a named rule (object rules without a usable `name`, numbers)
// count as `required`: `parseRules` skips them, so one `required` rule is added per entry to keep the
// field required. Used by both the legacy `rules:` conversion and the `validation:` normalization.
function legacyRequiredCount(entries: any[]): number {
  return entries.filter((entry: any) => {
    if (entry === null || entry === undefined || typeof entry === 'string') {
      return false;
    }

    // An inline function rule is a rule of its own, not a stand-in for `required`.
    if (typeof entry === 'function') {
      return false;
    }

    if (typeof entry === 'object' && !Array.isArray(entry)) {
      return typeof entry.name !== 'string' || entry.name.trim() === '';
    }

    return true;
  }).length;
}

function toValidationRules(rules: any, isKnownRule?: (name: string) => boolean): any[] {
  const entries = Array.isArray(rules) ? rules.filter((r: any) => r != null) : [rules];
  const converted = parseRules(rules, { isKnownRule });
  const legacyRequired = legacyRequiredCount(entries);

  for (let i = 0; i < legacyRequired; i++) {
    converted.push({ name: 'required', params: [] });
  }

  return converted;
}

// A list's `options.minItems` / `options.maxItems` become the size rules `min:N` / `max:N` (which count the
// items of an array), unless the schema already carries its own `min` / `max` rule.
const ITEM_BOUND_TYPES = ['list', 'compact-list'];

function applyItemBounds(schema: TBaseFormInputSchema): void {
  const options: any = (schema as any).options;

  if (!ITEM_BOUND_TYPES.includes(String(schema.type)) || !options) {
    return;
  }

  const rules: any[] = Array.isArray(schema.validation) ? [...schema.validation] : [];
  const bounds: Array<[string, any]> = [
    ['min', options.minItems],
    ['max', options.maxItems]
  ];

  for (const [name, raw] of bounds) {
    const count = Number(raw);

    if (
      raw === undefined ||
      raw === null ||
      Number.isNaN(count) ||
      count <= 0 ||
      rules.some(r => r && r.name === name)
    ) {
      continue;
    }

    rules.push({ name, params: [String(count)] });
  }

  if (rules.length > 0) {
    schema.validation = rules;
  }
}

export class SchemaParser {
  private options: SchemaParserOptions;
  private inputFactory: InputFactory;
  private validationEngine: ValidationEngine;
  // Rule names the form knows (built-in + registered): a bare comma-token that names one ends a parameter list.
  private isKnownRule = (name: string): boolean => this.validationEngine.hasRule(name);
  // Parse results cached by schema reference identity (WeakMap, cleaned on GC)
  private parseCache: WeakMap<TBaseFormInputSchema[], ParseResult> = new WeakMap();

  constructor(options: SchemaParserOptions = {}) {
    this.options = {
      language: 'en',
      isMultiLang: false,
      strictMode: true,
      allowUnknownTypes: false,
      conditionalFields: true,
      ...options
    };

    this.inputFactory = options.inputFactory || new InputFactory();
    this.validationEngine = options.validationEngine || new ValidationEngine();
  }

  /** Clear the parse cache; call after adding rules or changing options. */
  clearCache(): void {
    this.parseCache = new WeakMap();
  }

  parse(schema: TBaseFormInputSchema[]): ParseResult {
    if (Array.isArray(schema)) {
      const cached = this.parseCache.get(schema);

      if (cached) {
        return cached;
      }
    }

    const result: ParseResult = {
      inputs: [],
      errors: [],
      warnings: [],
      metadata: {
        totalInputs: 0,
        inputTypes: {},
        hasConditionalFields: false,
        hasValidation: false,
        languages: []
      }
    };

    try {
      const validationResult = this.validateSchema(schema);

      result.errors.push(...validationResult.errors);
      result.warnings.push(...validationResult.warnings);

      if (this.options.strictMode && result.errors.length > 0) {
        console.error('[SchemaParser] Critical errors in strict mode, stopping parsing');

        return result;
      }

      for (let i = 0; i < schema.length; i++) {
        try {
          const schemaItem = schema[i];
          const normalizedSchemaItem = this.normalizeSchema(schemaItem, i);

          const schemaWarnings = (normalizedSchemaItem as any)._warnings || [];

          result.warnings.push(...schemaWarnings);
          delete (normalizedSchemaItem as any)._warnings;

          const parsedInputs = this.parseSchemaItemInternal(normalizedSchemaItem, i);

          result.inputs.push(...parsedInputs);

          this.updateMetadata(result.metadata, normalizedSchemaItem, parsedInputs);
        } catch (error) {
          const errorMessage = `Error parsing schema item at index ${i}: ${error}`;

          console.error('[SchemaParser]', errorMessage);

          if (this.options.strictMode) {
            result.errors.push(errorMessage);
          } else {
            result.warnings.push(errorMessage);
          }
        }
      }

      result.metadata.totalInputs = result.inputs.length;
    } catch (error) {
      const errorMessage = `Critical error during schema parsing: ${error}`;

      console.error('[SchemaParser]', errorMessage);
      result.errors.push(errorMessage);
    }

    // Cache only error-free results
    if (Array.isArray(schema) && result.errors.length === 0) {
      this.parseCache.set(schema, result);
    }

    return result;
  }

  setLanguage(language: string): this {
    this.options.language = language;

    return this;
  }

  setMultiLang(isMultiLang: boolean): this {
    this.options.isMultiLang = isMultiLang;

    return this;
  }

  setStrictMode(strictMode: boolean): this {
    this.options.strictMode = strictMode;

    return this;
  }

  getOptions(): SchemaParserOptions {
    return { ...this.options };
  }

  clone(newOptions: Partial<SchemaParserOptions> = {}): SchemaParser {
    return new SchemaParser({
      ...this.options,
      ...newOptions
    });
  }

  private parseSchemaItemInternal(normalizedSchema: TBaseFormInputSchema, index: number): IBaseEditFormInput[] {
    const inputs: IBaseEditFormInput[] = [];

    if (normalizedSchema.condition && !this.options.conditionalFields) {
      getLogger().warn('core', String(`[SchemaParser] Conditional field ignored: ${normalizedSchema.key}`));

      return inputs;
    }

    const localizedSchema = this.processLocalization(normalizedSchema);

    try {
      const input = this.inputFactory.createInput(localizedSchema);

      inputs.push(input);

      const nestedInputs = this.parseNestedStructures(localizedSchema);

      inputs.push(...nestedInputs);
    } catch (error) {
      const errorMessage = `Failed to create input for type '${normalizedSchema.type}': ${error}`;

      if (this.options.allowUnknownTypes) {
        getLogger().warn('core', `[SchemaParser] ${errorMessage}`);
        const placeholderInput = this.createPlaceholderInput(normalizedSchema);

        if (placeholderInput) {
          inputs.push(placeholderInput);
        }
      } else {
        throw new Error(errorMessage);
      }
    }

    return inputs;
  }

  private normalizeSchema(schema: TBaseFormInputSchema, index: number): TBaseFormInputSchema {
    const normalized = { ...schema };
    const warnings: string[] = [];

    // Structure containers work without a key: an auto-key would wrap their data under a spurious key
    // (a keyless multilang-section means flat multilang format).
    const KEYLESS_STRUCTURE_TYPES = [
      'multilang-section',
      'section',
      'columns',
      'column',
      'tabs',
      'tab',
      'accordion',
      'accordion-section'
    ];

    if (!normalized.key && !KEYLESS_STRUCTURE_TYPES.includes(String(normalized.type))) {
      normalized.key = `input_${index}`;
      const warning = `Generated key for input at index ${index}: ${normalized.key} for type: ${normalized.type}`;

      getLogger().warn('core', String(`[SchemaParser] ${warning}`));
      getLogger().warn('core', '[SchemaParser] Original schema:', schema);
      warnings.push(warning);
    }

    if (this.options.defaultValues) {
      const defaultValue = this.options.defaultValues[normalized.key as string];

      if (defaultValue !== undefined && normalized.value === undefined) {
        normalized.value = defaultValue;
      }
    }

    if (!normalized.type && (normalized as any).identifier) {
      normalized.type = (normalized as any).identifier;
      const warning = `Converted identifier '${(normalized as any).identifier}' to type for backward compatibility`;

      getLogger().warn('core', String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    if (!normalized.type) {
      normalized.type = 'text';
      const warning = `Set default type 'text' for input at index ${index}`;

      getLogger().warn('core', String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    normalized.type = normalized.type.toLowerCase();

    if (normalized.type) {
      const rawType = normalized.type;
      const typeMap: Record<string, string> = {
        rich_text: 'rich-text',
        richtext: 'rich-text',
        'tags[]': 'tags',
        tag: 'tags',
        columns: 'columns',
        column: 'column',
        // PHP StringInput → text
        string: 'text',
        // select-search → select (plugin overrides with search support)
        'select-search': 'select'
      };

      if (typeMap[rawType]) {
        normalized.type = typeMap[rawType];
        if (normalized.type !== rawType) {
          const warning = `Normalized input type '${rawType}' to '${normalized.type}' at index ${index}`;

          getLogger().warn('core', String(`[SchemaParser] ${warning}`));
          warnings.push(warning);
        }
      }

      // 'date-range' and 'date-time' are intentionally NOT converted here.
      // When FlatPickrPlugin is registered it intercepts both types.
      // When it is NOT registered DateInput handles them as built-in fallback:
      //   date-range  → two b-form-datepicker pickers (range mode)
      //   date-time   → native <input type="datetime-local">
    }

    // The schema contract: `options: [...]` of a select-like field is its `items`, and a key the type
    // declares at the top level (`min`, `maxLength`, `step` ...) reaches the input through `options`.
    Object.assign(normalized, normalizeFieldSchema(normalized));

    // Normalize object-map `items` → array of {value,text} for select-like inputs.
    // Preserves `items` as the universal top-level field (NOT moved to `options`).
    // The `options` field is reserved for the component-config bag (3-tier separation).
    const selectTypes = [
      'select',
      'combobox',
      'select-search',
      'radio',
      'checkbox-group',
      'button-toggle-group',
      'tags'
    ];

    if (selectTypes.includes(normalized.type) && (normalized as any).items) {
      const raw = (normalized as any).items;

      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        (normalized as any).items = Object.entries(raw).map(([value, text]) => ({ value, text: String(text) }));
      }
    }

    // The rule parser owns the whole Laravel grammar (top-level '|' OR ',',
    // verbatim regex patterns, object rules with per-rule messages).
    if ((normalized as any).rules && !normalized.validation) {
      normalized.validation = toValidationRules((normalized as any).rules, this.isKnownRule);

      const warning = `Converted old 'rules' to 'validation' format for backward compatibility`;

      getLogger().warn('core', String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    if ((normalized as any).inputs && Array.isArray((normalized as any).inputs) && !(normalized as any).structure) {
      (normalized as any).structure = (normalized as any).inputs;
      const warning = `Converted old 'inputs' to 'structure' format for backward compatibility`;

      getLogger().warn('core', String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    // Attach warnings as a temporary property to pass back to caller
    (normalized as any)._warnings = warnings;

    if (normalized.validation != null) {
      normalized.validation = toValidationRules(normalized.validation, this.isKnownRule);
    }

    applyItemBounds(normalized);

    return normalized;
  }

  private processLocalization(schema: TBaseFormInputSchema): TBaseFormInputSchema {
    const localized = { ...schema };

    if (this.options.isMultiLang && this.options.language) {
      if (typeof localized.label === 'object' && localized.label !== null) {
        localized.label =
          localized.label[this.options.language] || localized.label['en'] || Object.values(localized.label)[0] || '';
      }

      if (typeof localized.placeholder === 'object' && localized.placeholder !== null) {
        localized.placeholder =
          localized.placeholder[this.options.language] ||
          localized.placeholder['en'] ||
          Object.values(localized.placeholder)[0] ||
          '';
      }

      if (localized.options && Array.isArray(localized.options)) {
        localized.options = localized.options.map(option => ({
          ...option,
          label:
            typeof option.label === 'object'
              ? option.label[this.options.language!] || option.label['en'] || Object.values(option.label)[0] || ''
              : option.label
        }));
      }
    }

    return localized;
  }

  private parseNestedStructures(schema: TBaseFormInputSchema): IBaseEditFormInput[] {
    const nestedInputs: IBaseEditFormInput[] = [];

    // Wrapper types whose children are rendered by their own Vue components
    const wrapperTypes = [
      'tabs',
      'columns',
      'list',
      'compact-list',
      'section',
      'switch-section',
      'multilang-section',
      'accordion',
      'accordion-section',
      'tab',
      'column'
    ];

    // For structure wrapper types (columns, tabs, etc.) do NOT flatten nested inputs —
    // they will be handled by their corresponding Vue components (Columns.vue, Tabs.vue)
    if (wrapperTypes.includes(schema.type)) {
      return nestedInputs;
    }

    if (schema.structure && Array.isArray(schema.structure)) {
      const structureResult = this.parse(schema.structure);

      nestedInputs.push(...structureResult.inputs);
    }

    if (schema.inputs && Array.isArray(schema.inputs)) {
      const inputsResult = this.parse(schema.inputs);

      nestedInputs.push(...inputsResult.inputs);
    }

    // 3) Process 'items' only for non-leaf structure types (section, etc.)
    // Leaf types treat 'items' as option-list / data, NOT nested structure.
    const leafTypes = [
      'select',
      'combobox',
      'select-search',
      'radio',
      'checkbox-group',
      'button-toggle-group',
      'tags',
      'text',
      'email',
      'password',
      'url',
      'tel',
      'search',
      'textarea',
      'number',
      'range',
      'spin-number',
      'date',
      'datetime',
      'date-time',
      'date-range',
      'time',
      'file',
      'image',
      'image-uploader',
      'color',
      'color-palette',
      'gradient',
      'switch',
      'checkbox',
      'rich-text',
      'code',
      'editor',
      'map',
      'button',
      'hidden',
      'custom'
    ];

    if (schema.items && Array.isArray(schema.items) && !leafTypes.includes(schema.type)) {
      const itemsResult = this.parse(schema.items);

      nestedInputs.push(...itemsResult.inputs);
    }

    // 4) Legacy 'columns' format (TBaseFormInputSchema[][] → flatten before parsing)
    if (schema.columns && Array.isArray(schema.columns)) {
      const flatCols = (schema.columns as TBaseFormInputSchema[][]).flat();
      const columnsResult = this.parse(flatCols);

      nestedInputs.push(...columnsResult.inputs);
    }

    if (schema.tabs && Array.isArray(schema.tabs)) {
      const tabsResult = this.parse(schema.tabs);

      nestedInputs.push(...tabsResult.inputs);
    }

    return nestedInputs;
  }

  private validateSchema(schema: TBaseFormInputSchema[]): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!Array.isArray(schema)) {
      errors.push('Schema must be an array');

      return { errors, warnings };
    }

    const usedKeys = new Set<string>();

    for (let i = 0; i < schema.length; i++) {
      const item = schema[i];

      if (!item.type) {
        errors.push(`Schema item at index ${i} is missing required 'type' field`);
        continue;
      }

      if (item.key) {
        if (usedKeys.has(item.key as string)) {
          errors.push(`Duplicate key '${item.key}' found at index ${i}`);
        } else {
          usedKeys.add(item.key as string);
        }
      }

      if (!this.inputFactory.hasInputType(item.type)) {
        const message = `Unknown input type '${item.type}' at index ${i}`;

        if (this.options.allowUnknownTypes) {
          warnings.push(message);
        } else {
          errors.push(message);
        }
      }

      const typeValidation = this.validateInputType(item, i);

      errors.push(...typeValidation.errors);
      warnings.push(...typeValidation.warnings);
    }

    return { errors, warnings };
  }

  private validateInputType(schema: TBaseFormInputSchema, index: number): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!this.inputFactory.hasInputType(schema.type)) {
      return { errors, warnings };
    }

    switch (schema.type) {
      case 'select':
      case 'radio':
        const selectSchema = schema as any;
        // 3-tier schema: items live at top-level. Accept array OR object-map.
        // `options: [...]` is the same list under its other name (schema/contract.ts).
        const selectItems =
          selectSchema.items !== undefined
            ? selectSchema.items
            : Array.isArray(selectSchema.options)
              ? selectSchema.options
              : undefined;

        if (schema.key && (!selectItems || (!Array.isArray(selectItems) && typeof selectItems !== 'object'))) {
          errors.push(`Input type '${schema.type}' at index ${index} requires 'items' array or object-map`);
        }

        break;

      case 'range':
        const rangeSchema = schema as any;
        const rangeMin = rangeSchema.options?.min ?? rangeSchema.min;
        const rangeMax = rangeSchema.options?.max ?? rangeSchema.max;

        if (typeof rangeMin !== 'number' || typeof rangeMax !== 'number') {
          errors.push(`Input type 'range' at index ${index} requires numeric 'min' and 'max' values`);
        }

        if (rangeMin >= rangeMax) {
          errors.push(`Input type 'range' at index ${index}: 'min' must be less than 'max'`);
        }

        break;

      case 'tabs':
        const tabsSchema = schema as any;
        const tabsArray = tabsSchema.items || tabsSchema.tabs || tabsSchema.inputs;

        if (!tabsArray || !Array.isArray(tabsArray)) {
          errors.push(`Input type 'tabs' at index ${index} requires 'items', 'tabs', or 'inputs' array`);
        } else {
          for (let i = 0; i < tabsArray.length; i++) {
            const tab = tabsArray[i];

            // For 'tabs' format, require 'key', for 'inputs' format it's optional
            if (tabsSchema.tabs && !tab.key) {
              errors.push(`Tab at index ${i} in tabs input at index ${index} is missing 'key'`);
            }

            const tabContent = tab.structure || tab.inputs;

            if (!tabContent || !Array.isArray(tabContent)) {
              errors.push(`Tab at index ${i} in tabs input at index ${index} is missing 'structure' or 'inputs' array`);
            }
          }
        }

        break;

      case 'columns':
        const columnsSchema = schema as any;
        const columnsArray = columnsSchema.columns || columnsSchema.inputs || columnsSchema.items;

        if (!columnsArray || !Array.isArray(columnsArray)) {
          errors.push(`Input type 'columns' at index ${index} requires 'columns', 'inputs', or 'items' array`);
        }

        break;

      case 'multilang-section':
        const multilangSchema = schema as any;

        if (!multilangSchema.inputs || !Array.isArray(multilangSchema.inputs)) {
          errors.push(`Input type 'multilang-section' at index ${index} requires 'inputs' array`);
        }

        break;
    }

    return { errors, warnings };
  }

  private createPlaceholderInput(schema: TBaseFormInputSchema): IBaseEditFormInput | null {
    try {
      const placeholderSchema = {
        ...schema,
        type: 'text',
        placeholder: `Unknown type: ${schema.type}`
      };

      return this.inputFactory.createInput(placeholderSchema);
    } catch (error) {
      console.error('[SchemaParser] Failed to create placeholder input:', error);

      return null;
    }
  }

  private updateMetadata(
    metadata: ParseResult['metadata'],
    schema: TBaseFormInputSchema,
    inputs: IBaseEditFormInput[]
  ): void {
    if (!metadata.inputTypes[schema.type]) {
      metadata.inputTypes[schema.type] = 0;
    }

    metadata.inputTypes[schema.type]++;

    if (schema.condition) {
      metadata.hasConditionalFields = true;
    }

    if (schema.validation && Array.isArray(schema.validation) && schema.validation.length > 0) {
      metadata.hasValidation = true;
    }

    if ((schema as any).rules && Array.isArray((schema as any).rules) && (schema as any).rules.length > 0) {
      metadata.hasValidation = true;
    }

    if (typeof schema.label === 'object' && schema.label !== null) {
      const languages = Object.keys(schema.label);

      for (const lang of languages) {
        if (!metadata.languages.includes(lang)) {
          metadata.languages.push(lang);
        }
      }
    }
  }

  static parse(schema: TBaseFormInputSchema[], options: SchemaParserOptions = {}): ParseResult {
    const parser = new SchemaParser(options);

    return parser.parse(schema);
  }

  static parseSimple(schema: TBaseFormInputSchema[]): IBaseEditFormInput[] {
    const result = SchemaParser.parse(schema, { strictMode: false });

    return result.inputs;
  }
}

export function createSchemaParser(options: SchemaParserOptions = {}): SchemaParser {
  return new SchemaParser(options);
}

let globalSchemaParser: SchemaParser | null = null;

export function getGlobalSchemaParser(): SchemaParser {
  if (!globalSchemaParser) {
    globalSchemaParser = new SchemaParser();
  }

  return globalSchemaParser;
}

export function setGlobalSchemaParser(parser: SchemaParser): void {
  globalSchemaParser = parser;
}
