import { TBaseFormInputSchema, IBaseEditFormInput } from '../types/interfaces';
import { InputFactory } from './InputFactory';
import { ValidationEngine } from './ValidationEngine';
import { AnyInputSchema } from '../types/input-types';
import { AnyStructureSchema } from '../types/structure-types';
import { getLogger } from '../utils/Logger';
import _ from 'lodash';

// Schema parser options interface
export interface SchemaParserOptions {
  language?: string
  isMultiLang?: boolean
  inputFactory?: InputFactory
  validationEngine?: ValidationEngine
  strictMode?: boolean
  allowUnknownTypes?: boolean
  defaultValues?: Record<string, any>
  conditionalFields?: boolean
}

// Parse result interface
export interface ParseResult {
  inputs: IBaseEditFormInput[]
  errors: string[]
  warnings: string[]
  metadata: {
    totalInputs: number
    inputTypes: Record<string, number>
    hasConditionalFields: boolean
    hasValidation: boolean
    languages: string[]
  }
}

// Schema parser class
export class SchemaParser {
  private options: SchemaParserOptions
  private inputFactory: InputFactory
  private validationEngine: ValidationEngine
  // Phase 10F: cache parse results by schema reference identity (WeakMap auto-cleans on GC)
  private parseCache: WeakMap<TBaseFormInputSchema[], ParseResult> = new WeakMap()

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

    // console.log('[SchemaParser] Initialized with options:', this.options)
    // console.log('[SchemaParser] All methods available as class methods')
  }

  /** Phase 10F: Clear parse cache. Call after adding rules / changing options. */
  clearCache(): void {
    this.parseCache = new WeakMap();
  }

  // Main schema parse method
  parse(schema: TBaseFormInputSchema[]): ParseResult {
    // Phase 10F: cache by reference identity
    if (Array.isArray(schema)) {
      const cached = this.parseCache.get(schema);

      if (cached) {
return cached;
}
    }
    // console.log(`[SchemaParser] Parsing schema with ${schema.length} items`)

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

      // In strict mode, stop on critical errors
      if (this.options.strictMode && result.errors.length > 0) {
        console.error('[SchemaParser] Critical errors in strict mode, stopping parsing');

        return result;
      }

      for (let i = 0; i < schema.length; i++) {
        try {
          const schemaItem = schema[i];
          const normalizedSchemaItem = this.normalizeSchema(schemaItem, i);

          // Collect warnings from normalization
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

      // console.log(`[SchemaParser] Parsing completed. Created ${result.inputs.length} inputs`)

    } catch (error) {
      const errorMessage = `Critical error during schema parsing: ${error}`;

      console.error('[SchemaParser]', errorMessage);
      result.errors.push(errorMessage);
    }

    // Phase 10F: write to cache only when no errors (avoid caching broken results)
    if (Array.isArray(schema) && result.errors.length === 0) {
      this.parseCache.set(schema, result);
    }

    return result;
  }

  // Public class methods
  setLanguage(language: string): this {
    this.options.language = language;

    // console.log(`[SchemaParser] Language set to: ${language}`)
    return this;
  }

  setMultiLang(isMultiLang: boolean): this {
    this.options.isMultiLang = isMultiLang;

    // console.log(`[SchemaParser] Multi-language mode: ${isMultiLang}`)
    return this;
  }

  setStrictMode(strictMode: boolean): this {
    this.options.strictMode = strictMode;

    // console.log(`[SchemaParser] Strict mode: ${strictMode}`)
    return this;
  }

  getOptions(): SchemaParserOptions {
    return { ...this.options };
  }

  logOptions(): void {
    // console.log('[SchemaParser] Current options:', this.options)
  }

  clone(newOptions: Partial<SchemaParserOptions> = {}): SchemaParser {
    return new SchemaParser({
      ...this.options,
      ...newOptions
    });
  }

  // Parse a single normalized schema item (internal)
  private parseSchemaItemInternal(normalizedSchema: TBaseFormInputSchema, index: number): IBaseEditFormInput[] {
    const inputs: IBaseEditFormInput[] = [];

    // console.log(`[SchemaParser] parseSchemaItemInternal: type=${normalizedSchema.type}, key=${normalizedSchema.key}, index=${index}`)

    if (normalizedSchema.condition && !this.options.conditionalFields) {
      getLogger().warn("core", String(`[SchemaParser] Conditional field ignored: ${normalizedSchema.key}`));

      return inputs;
    }

    const localizedSchema = this.processLocalization(normalizedSchema);

    try {
      // console.log(`[SchemaParser] Creating input for type: ${localizedSchema.type}`)
      const input = this.inputFactory.createInput(localizedSchema);

      // console.log(`[SchemaParser] Created input: type=${input.getType()}, key=${input.getKey()}`)
      inputs.push(input);

      // Recursively process nested structures
      const nestedInputs = this.parseNestedStructures(localizedSchema);

      inputs.push(...nestedInputs);

    } catch (error) {
      const errorMessage = `Failed to create input for type '${normalizedSchema.type}': ${error}`;

      if (this.options.allowUnknownTypes) {
        getLogger().warn("core", `[SchemaParser] ${errorMessage}`);
        // Create a placeholder for unknown types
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

  // Normalize a schema item
  private normalizeSchema(schema: TBaseFormInputSchema, index: number): TBaseFormInputSchema {
    const normalized = { ...schema };
    const warnings: string[] = [];

    // Generate a key if missing.
    // Structure container types can work without a key —
    // skipping auto-key for them avoids wrapping data under a spurious key.
    // In particular, a keyless multilang-section means flat multilang format (not wrapped).
    const KEYLESS_STRUCTURE_TYPES = ['multilang-section', 'section', 'columns', 'column', 'tabs', 'tab', 'accordion', 'accordion-section'];

    if (!normalized.key && !KEYLESS_STRUCTURE_TYPES.includes(String(normalized.type))) {
      normalized.key = `input_${index}`;
      const warning = `Generated key for input at index ${index}: ${normalized.key} for type: ${normalized.type}`;

      getLogger().warn("core", String(`[SchemaParser] ${warning}`));
      getLogger().warn("core", '[SchemaParser] Original schema:', schema);
      warnings.push(warning);
    }

    // Apply default values from options
    if (this.options.defaultValues) {
      const defaultValue = this.options.defaultValues[normalized.key as string];

      if (defaultValue !== undefined && normalized.value === undefined) {
        normalized.value = defaultValue;
      }
    }

    // Backward compatibility: handle old format
    // Convert old 'identifier' to 'type' if type is missing
    if (!normalized.type && (normalized as any).identifier) {
      normalized.type = (normalized as any).identifier;
      const warning = `Converted identifier '${(normalized as any).identifier}' to type for backward compatibility`;

      getLogger().warn("core", String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    // Set default type if still missing
    if (!normalized.type) {
      normalized.type = 'text';
      const warning = `Set default type 'text' for input at index ${index}`;

      getLogger().warn("core", String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    // Normalize type to lowercase
    normalized.type = normalized.type.toLowerCase();

    // Normalize common type aliases
    if (normalized.type) {
      const rawType = normalized.type;
      const typeMap: Record<string, string> = {
        'rich_text': 'rich-text',
        'richtext': 'rich-text',
        'tags[]': 'tags',
        'tag': 'tags',
        'columns': 'columns',
        'column': 'column',
        // PHP StringInput → text
        'string': 'text',
        // select-search → select (plugin overrides with search support)
        'select-search': 'select'
      };

      if (typeMap[rawType]) {
        normalized.type = typeMap[rawType];
        if (normalized.type !== rawType) {
          const warning = `Normalized input type '${rawType}' to '${normalized.type}' at index ${index}`;

          getLogger().warn("core", String(`[SchemaParser] ${warning}`));
          warnings.push(warning);
        }
      }

      // 'date-range' and 'date-time' are intentionally NOT converted here.
      // When FlatPickrPlugin is registered it intercepts both types.
      // When it is NOT registered DateInput handles them as built-in fallback:
      //   date-range  → two b-form-datepicker pickers (range mode)
      //   date-time   → native <input type="datetime-local">
    }

    // Normalize object-map `items` → array of {value,text} for select-like inputs.
    // Preserves `items` as the universal top-level field (NOT moved to `options`).
    // The `options` field is reserved for the component-config bag (3-tier separation).
    const selectTypes = ['select', 'combobox', 'select-search', 'radio', 'checkbox-group', 'button-toggle-group', 'tags'];

    if (selectTypes.includes(normalized.type) && (normalized as any).items) {
      const raw = (normalized as any).items;

      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        (normalized as any).items = Object.entries(raw).map(([value, text]) => ({ value, text: String(text) }));
      }
      // Array form left as-is.
    }

    // Backward compatibility: convert old 'rules' to new 'validation' format
    // Handles both string ("required") and array (["required"]) formats
    if ((normalized as any).rules && !normalized.validation) {
      const rawRules = (normalized as any).rules;
      const rulesArray = Array.isArray(rawRules)
        ? rawRules
        : typeof rawRules === 'string'
          ? rawRules.split('|').map((r: string) => r.trim()).filter(Boolean)
          : [rawRules];

      normalized.validation = rulesArray.map((rule: any) =>
        typeof rule === 'string'
          ? this.parseStringRule(rule)
          : {
              name: rule.name || 'required',
              params: rule.params ? rule.params : [],
              message: rule.message ? rule.message : undefined
            }
      );
      const warning = `Converted old 'rules' to 'validation' format for backward compatibility`;

      getLogger().warn("core", String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    // Backward compatibility: convert old 'inputs' to new 'structure' format
    if ((normalized as any).inputs && Array.isArray((normalized as any).inputs) && !(normalized as any).structure) {
      (normalized as any).structure = (normalized as any).inputs;
      const warning = `Converted old 'inputs' to 'structure' format for backward compatibility`;

      getLogger().warn("core", String(`[SchemaParser] ${warning}`));
      warnings.push(warning);
    }

    // Attach warnings as a temporary property to pass back to caller
    (normalized as any)._warnings = warnings;

    // Normalize validation rules array
    if (normalized.validation && Array.isArray(normalized.validation)) {
      normalized.validation = normalized.validation.filter(r => r != null).map(rule => {
        if (typeof rule === 'string') {
          return this.parseStringRule(rule);
        }

        if (rule && typeof rule === 'object') {
          const ruleObj = rule as any;

          return {
            name: ruleObj.name || 'required',
            params: Array.isArray(ruleObj.params) ? ruleObj.params : [],
            message: ruleObj.message || undefined
          };
        }

        return { name: 'required', params: [], message: undefined };
      });
    }

    return normalized;
  }

  /**
   * Parse a Laravel-style string rule into { name, params }.
   * "required"        → { name: 'required', params: [] }
   * "min:5"           → { name: 'min', params: [5] }
   * "between:1,10"    → { name: 'between', params: [1, 10] }
   * "required_if:a,b" → { name: 'required_if', params: ['a', 'b'] }
   * Numeric-looking params are coerced to Number so validators comparing with
   * `>=`/`<=` work; everything else stays a string (field refs, expected values).
   */
  private parseStringRule(rule: string): { name: string; params: any[]; message: undefined } {
    const trimmed = rule.trim();
    const colonIdx = trimmed.indexOf(':');

    if (colonIdx === -1) {
      return { name: trimmed, params: [], message: undefined };
    }

    const name = trimmed.slice(0, colonIdx).trim();
    const params = trimmed
      .slice(colonIdx + 1)
      .split(',')
      .map(p => p.trim())
      .map(p => (p !== '' && !isNaN(Number(p)) ? Number(p) : p));

    return { name, params, message: undefined };
  }

  // Process localization for multilang schemas
  private processLocalization(schema: TBaseFormInputSchema): TBaseFormInputSchema {
    const localized = { ...schema };

    if (this.options.isMultiLang && this.options.language) {
      // Resolve multilang labels
      if (typeof localized.label === 'object' && localized.label !== null) {
        localized.label = localized.label[this.options.language] ||
                         localized.label['en'] ||
                         Object.values(localized.label)[0] || '';
      }

      // Resolve multilang placeholders
      if (typeof localized.placeholder === 'object' && localized.placeholder !== null) {
        localized.placeholder = localized.placeholder[this.options.language] ||
                               localized.placeholder['en'] ||
                               Object.values(localized.placeholder)[0] || '';
      }

      // Resolve multilang option labels
      if (localized.options && Array.isArray(localized.options)) {
        localized.options = localized.options.map(option => ({
          ...option,
          label: typeof option.label === 'object'
            ? option.label[this.options.language!] || option.label['en'] || Object.values(option.label)[0] || ''
            : option.label
        }));
      }
    }

    return localized;
  }

  // Parse nested structures
  private parseNestedStructures(schema: TBaseFormInputSchema): IBaseEditFormInput[] {
    const nestedInputs: IBaseEditFormInput[] = [];

    // Wrapper types whose children are rendered by their own Vue components
    const wrapperTypes = ['tabs', 'columns', 'list', 'compact-list', 'section', 'switch-section', 'multilang-section', 'accordion', 'accordion-section', 'tab', 'column'];

    // console.log(`[SchemaParser] parseNestedStructures for type: ${schema.type}, isWrapper: ${wrapperTypes.includes(schema.type)}`)

    // For structure wrapper types (columns, tabs, etc.) do NOT flatten nested inputs —
    // they will be handled by their corresponding Vue components (Columns.vue, Tabs.vue)
    if (wrapperTypes.includes(schema.type)) {
      // console.log(`[SchemaParser] Skipping nested parsing for wrapper type: ${schema.type}`)
      return nestedInputs;
    }

    // 1) Process 'structure'
    if (schema.structure && Array.isArray(schema.structure)) {
      const structureResult = this.parse(schema.structure);

      nestedInputs.push(...structureResult.inputs);
    }

    // 2) Process 'inputs'
    if (schema.inputs && Array.isArray(schema.inputs)) {
      const inputsResult = this.parse(schema.inputs);

      nestedInputs.push(...inputsResult.inputs);
    }

    // 3) Process 'items' only for non-leaf structure types (section, etc.)
    // Leaf types treat 'items' as option-list / data, NOT nested structure.
    const leafTypes = [
      // selection / option-bearing
      'select', 'combobox', 'select-search', 'radio', 'checkbox-group', 'button-toggle-group', 'tags',
      // text-like
      'text', 'email', 'password', 'url', 'tel', 'search', 'textarea',
      // numeric
      'number', 'range', 'spin-number',
      // date/time
      'date', 'datetime', 'date-time', 'date-range', 'time',
      // media / files
      'file', 'image', 'image-uploader',
      // color / visual
      'color', 'color-palette', 'gradient',
      // toggles
      'switch', 'checkbox',
      // rich content
      'rich-text', 'code', 'editor', 'map',
      // misc
      'button', 'hidden', 'custom'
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

    // 5) Legacy 'tabs' format
    if (schema.tabs && Array.isArray(schema.tabs)) {
      const tabsResult = this.parse(schema.tabs);

      nestedInputs.push(...tabsResult.inputs);
    }

    return nestedInputs;
  }

  // Validate the schema array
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

      // Check required fields
      if (!item.type) {
        errors.push(`Schema item at index ${i} is missing required 'type' field`);
        continue;
      }

      // Check for duplicate keys
      if (item.key) {
        if (usedKeys.has(item.key as string)) {
          errors.push(`Duplicate key '${item.key}' found at index ${i}`);
        } else {
          usedKeys.add(item.key as string);
        }
      }

      // Check input type registration
      if (!this.inputFactory.hasInputType(item.type)) {
        const message = `Unknown input type '${item.type}' at index ${i}`;

        if (this.options.allowUnknownTypes) {
          warnings.push(message);
        } else {
          errors.push(message);
        }
      }

      // Type-specific validation
      const typeValidation = this.validateInputType(item, i);

      errors.push(...typeValidation.errors);
      warnings.push(...typeValidation.warnings);
    }

    return { errors, warnings };
  }

  // Validate a specific input type schema
  private validateInputType(schema: TBaseFormInputSchema, index: number): { errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Skip validation for custom/plugin types that are not built-in
    if (!this.inputFactory.hasInputType(schema.type)) {
      // This is a custom plugin type, skip built-in validation
      return { errors, warnings };
    }

    switch (schema.type) {
      case 'select':
      case 'radio':
        const selectSchema = schema as any;
        // 3-tier schema: items live at top-level. Accept array OR object-map.
        const selectItems = selectSchema.items;

        if (schema.key && (!selectItems || (!Array.isArray(selectItems) && typeof selectItems !== 'object'))) {
          errors.push(`Input type '${schema.type}' at index ${index} requires 'items' array or object-map`);
        }

        break;

      case 'range':
        const rangeSchema = schema as any;
        // Check for options.min/max (new format) or direct min/max (old format)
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
        // Support 'items', 'tabs', and 'inputs' array formats for backward compatibility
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

            // Support both 'structure' and 'inputs' for tab content
            const tabContent = tab.structure || tab.inputs;

            if (!tabContent || !Array.isArray(tabContent)) {
              errors.push(`Tab at index ${i} in tabs input at index ${index} is missing 'structure' or 'inputs' array`);
            }
          }
        }

        break;

      case 'columns':
        const columnsSchema = schema as any;
        // Support 'columns', 'inputs', and 'items' (used by Columns.ts)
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

  // Create a placeholder input for unknown types
  private createPlaceholderInput(schema: TBaseFormInputSchema): IBaseEditFormInput | null {
    try {
      // Use 'text' type as a fallback placeholder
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

  // Update parse result metadata
  private updateMetadata(metadata: ParseResult['metadata'], schema: TBaseFormInputSchema, inputs: IBaseEditFormInput[]): void {
    // Count input types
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

    // Also check legacy 'rules' format
    if ((schema as any).rules && Array.isArray((schema as any).rules) && (schema as any).rules.length > 0) {
      metadata.hasValidation = true;
    }

    // Collect languages from multilang labels
    if (typeof schema.label === 'object' && schema.label !== null) {
      const languages = Object.keys(schema.label);

      for (const lang of languages) {
        if (!metadata.languages.includes(lang)) {
          metadata.languages.push(lang);
        }
      }
    }
  }

  // Static convenience methods
  static parse(schema: TBaseFormInputSchema[], options: SchemaParserOptions = {}): ParseResult {
    const parser = new SchemaParser(options);

    return parser.parse(schema);
  }

  static parseSimple(schema: TBaseFormInputSchema[]): IBaseEditFormInput[] {
    const result = SchemaParser.parse(schema, { strictMode: false });

    return result.inputs;
  }
}

// Factory function for creating new SchemaParser instances
export function createSchemaParser(options: SchemaParserOptions = {}): SchemaParser {
  return new SchemaParser(options);
}

// Global singleton instance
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

// Removed duplicate export to avoid conflicts
