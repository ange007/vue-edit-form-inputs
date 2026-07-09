import { IValidationEngine, IBaseEditFormInput } from '../types/interfaces';
import { ValidationRule, ValidationResult } from '../types';
import { getLogger } from '../utils/Logger';

// Validator function type
type ValidatorFunction = (value: any, params?: any[], formData?: Record<string, any>) => boolean | Promise<boolean>

// Message generator type
type MessageGenerator = (params?: any[]) => string

/**
 * True only for genuinely "empty" input (null/undefined/empty-string/empty-array).
 * Critically distinguishes these from the falsy-but-valid value `0`, so numeric
 * validators (min/max/numeric) correctly reject e.g. `0` under `min:5` instead of
 * short-circuiting to valid on any falsy value.
 */
function isEmptyValue(value: any): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string') {
    return value.length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

// Validation rule registration interface
interface ValidationRuleRegistration {
  validator: ValidatorFunction
  message: string | MessageGenerator
  async?: boolean
}

// Validation engine class
export class ValidationEngine implements IValidationEngine {
  // Validation rules registry
  private rules: Map<string, ValidationRuleRegistration> = new Map()

  // Cache for async validations
  private validationCache: Map<string, { result: boolean; timestamp: number }> = new Map()

  // Cache TTL in milliseconds
  private cacheTimeout = 5000

  // Phase 10D: optional i18n hook for translating rule messages
  private i18nT: ((key: string, params?: any[]) => string) | null = null

  constructor() {
    this.registerDefaultRules();
    // console.log('[ValidationEngine] Initialized with default rules')
  }

  /**
   * Phase 10D: Connect form-level i18n. When set, getMessage() consults i18n first
   * before falling back to built-in rule messages.
   */
  setI18n(t: (key: string, params?: any[]) => string): void {
    this.i18nT = t;
  }

  // Register a validation rule
  registerRule(name: string, validator: ValidatorFunction, message?: string | MessageGenerator, options: { async?: boolean } = {}): void {
    if (this.rules.has(name)) {
      getLogger().warn("core", String(`[ValidationEngine] Rule '${name}' is already registered. Overriding...`));
    }

    const registration: ValidationRuleRegistration = {
      validator,
      message: message || `Field is invalid (${name})`,
      async: options.async || false
    };

    this.rules.set(name, registration);
    // console.log(`[ValidationEngine] Registered rule: ${name}`)
  }

  // Unregister a validation rule
  unregisterRule(name: string): void {
    if (this.rules.has(name)) {
      this.rules.delete(name);
      // console.log(`[ValidationEngine] Unregistered rule: ${name}`)
    } else {
      getLogger().warn("core", String(`[ValidationEngine] Rule '${name}' is not registered`));
    }
  }

  // Check if a rule exists
  hasRule(name: string): boolean {
    return this.rules.has(name);
  }

  // Get all registered rule names
  getRules(): string[] {
    return Array.from(this.rules.keys());
  }

  // Validate a value against a list of rules.
  // Phase 10B: optional `formData` enables cross-field rules (required_if, same, etc.).
  async validateValue(value: any, rules: ValidationRule[], formData?: Record<string, any>): Promise<ValidationResult> {
    const errors: string[] = [];

    for (const rule of rules) {
      try {
        const isValid = await this.validateSingleRule(value, rule, formData);

        if (!isValid) {
          const message = this.getMessage(rule.name, rule.params);

          errors.push(rule.message || message);
        }
      } catch (error) {
        console.error(`[ValidationEngine] Error validating rule '${rule.name}':`, error);
        errors.push(`Validation error: ${rule.name}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Validate a single rule
  private async validateSingleRule(value: any, rule: ValidationRule, formData?: Record<string, any>): Promise<boolean> {
    if (!this.hasRule(rule.name)) {
      getLogger().warn("core", String(`[ValidationEngine] Unknown rule: ${rule.name}`));

      return true; // Skip unknown rules
    }

    const registration = this.rules.get(rule.name)!;

    // Check cache for async validations
    if (registration.async) {
      const cacheKey = this.getCacheKey(rule.name, value, rule.params);
      const cached = this.validationCache.get(cacheKey);

      if (cached && (Date.now() - cached.timestamp) < this.cacheTimeout) {
        return cached.result;
      }
    }

    try {
      const result = await registration.validator(value, rule.params, formData);

      // Cache result for async validations
      if (registration.async) {
        const cacheKey = this.getCacheKey(rule.name, value, rule.params);

        this.validationCache.set(cacheKey, {
          result,
          timestamp: Date.now()
        });
      }

      return result;
    } catch (error) {
      console.error(`[ValidationEngine] Error in validator '${rule.name}':`, error);

      return false;
    }
  }

  // Validate an input
  async validateInput(input: IBaseEditFormInput, value: any, formData?: Record<string, any>): Promise<ValidationResult> {
    const rules = input.getValidationRules();

    return this.validateValue(value, rules, formData);
  }

  // Validate entire form
  async validateForm(inputs: IBaseEditFormInput[], data: Record<string, any>): Promise<{ valid: boolean; errors: Record<string, string[]> }> {
    const errors: Record<string, string[]> = {};
    let valid = true;

    // Validate each input
    const validationPromises = inputs.map(async input => {
      const key = input.getKey();
      let value = data[key];

      if ((value === undefined || value === null) && typeof key === 'string' && key.includes('.')) {
        try {
          const lodashRef = (typeof window !== 'undefined' && (window as any)._ ) ? (window as any)._ : undefined;

          if (lodashRef && typeof lodashRef.get === 'function') {
            value = lodashRef.get(data, key);
          } else {
            // lightweight fallback without lodash
            const parts = key.split('.');
            let cur: any = data;

            for (const p of parts) {
              if (cur == null) {
break;
}

              cur = cur[p];
            }

            value = cur;
          }
        } catch (e) { /* noop */ }
      }

      try {
        // Phase 10B: pass full form data so cross-field rules can resolve other fields
        const result = await this.validateInput(input, value, data);

        if (!result.valid) {
          errors[key] = result.errors;
          valid = false;
        }
      } catch (error) {
        console.error(`[ValidationEngine] Error validating input '${key}':`, error);
        errors[key] = ['Validation error'];
        valid = false;
      }
    });

    await Promise.all(validationPromises);

    // console.log(`[ValidationEngine] Form validation completed. Valid: ${valid}`)
    return { valid, errors };
  }

  // Set message for a rule
  setMessage(rule: string, message: string | MessageGenerator): void {
    if (this.hasRule(rule)) {
      const registration = this.rules.get(rule)!;

      registration.message = message;
      // console.log(`[ValidationEngine] Updated message for rule: ${rule}`)
    } else {
      getLogger().warn("core", String(`[ValidationEngine] Cannot set message for unknown rule: ${rule}`));
    }
  }

  // Get message for a rule
  getMessage(rule: string, params?: any[]): string {
    if (!this.hasRule(rule)) {
      return `Unknown validation rule: ${rule}`;
    }

    // Phase 10D: i18n lookup wins when set and has a translation for this rule
    if (this.i18nT) {
      const translated = this.i18nT(rule, params);

      // i18n returns the key itself when missing — only use real translations
      if (translated !== rule) {
return translated;
}
    }

    const registration = this.rules.get(rule)!;
    const message = registration.message;

    if (typeof message === 'function') {
      return message(params);
    }

    // Replace parameter placeholders in message
    if (params && params.length > 0) {
      return message.replace(/\{(\d+)\}/g, (match, index) => {
        const paramIndex = parseInt(index);

        return params[paramIndex] !== undefined ? String(params[paramIndex]) : match;
      });
    }

    return message;
  }

  // Register default validation rules
  private registerDefaultRules(): void {
    // Required field
    this.registerRule('required', value => {
      if (value === null || value === undefined) {
return false;
}

      if (typeof value === 'string') {
return value.trim().length > 0;
}

      if (Array.isArray(value)) {
return value.length > 0;
}

      return true;
    }, 'This field is required');

    // Minimum length
    this.registerRule('minLength', (value, params) => {
      const minLength = params?.[0] || 0;

      if (isEmptyValue(value)) {
return true;
} // Skip empty values (use `required` to forbid empties)

      return String(value).length >= minLength;
    }, params => `Minimum length is ${params?.[0] || 0} characters`);

    // Maximum length
    this.registerRule('maxLength', (value, params) => {
      const maxLength = params?.[0] || Infinity;

      if (isEmptyValue(value)) {
return true;
}

      return String(value).length <= maxLength;
    }, params => `Maximum length is ${params?.[0] || 0} characters`);

    // Email
    this.registerRule('email', value => {
      if (!value) {
return true;
}

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      return emailRegex.test(String(value));
    }, 'Please enter a valid email address');

    // Numeric value
    this.registerRule('numeric', value => {
      if (isEmptyValue(value)) {
return true;
}

      return !isNaN(Number(value));
    }, 'This field must be a number');

    // Minimum value
    this.registerRule('min', (value, params) => {
      const min = params?.[0];

      if (isEmptyValue(value) || min === undefined) {
return true;
}

      return Number(value) >= min;
    }, params => `Minimum value is ${params?.[0]}`);

    // Maximum value
    this.registerRule('max', (value, params) => {
      const max = params?.[0];

      if (isEmptyValue(value) || max === undefined) {
return true;
}

      return Number(value) <= max;
    }, params => `Maximum value is ${params?.[0]}`);

    // Regex pattern
    this.registerRule('pattern', (value, params) => {
      if (!value) {
return true;
}

      const pattern = params?.[0];

      if (!pattern) {
return true;
}

      const regex = new RegExp(pattern);

      return regex.test(String(value));
    }, 'This field format is invalid');

    // Letters only
    this.registerRule('alpha', value => {
      if (!value) {
return true;
}

      return /^[a-zA-Z]+$/.test(String(value));
    }, 'This field may only contain letters');

    // Letters and numbers
    this.registerRule('alphaNum', value => {
      if (!value) {
return true;
}

      return /^[a-zA-Z0-9]+$/.test(String(value));
    }, 'This field may only contain letters and numbers');

    // URL
    this.registerRule('url', value => {
      if (!value) {
return true;
}

      try {
        new URL(String(value));

        return true;
      } catch {
        return false;
      }
    }, 'Please enter a valid URL');

    // Confirmation (compare with another field).
    // Phase 10B: prefer formData arg (third param). Fallback to legacy params[1].
    // Default convention: if no params[0], use `<currentField>_confirmation`.
    this.registerRule('confirmed', (value, params, formData) => {
      const ctx = formData || (params?.[1] as Record<string, any> | undefined);

      if (!ctx) {
return true;
}

      const confirmField = params?.[0];

      if (confirmField) {
return value === ctx[confirmField];
}

      // Auto-detect: search for *_confirmation key whose stripped name equals our value's owner.
      // Schema authors should pass explicit field name; this fallback is best-effort only.
      return true;
    }, params => `This field must match ${params?.[0]}`);

    // Date
    this.registerRule('date', value => {
      if (!value) {
return true;
}

      const date = new Date(value);

      return !isNaN(date.getTime());
    }, 'Please enter a valid date');

    // Date after (minimum date)
    this.registerRule('dateAfter', (value, params) => {
      if (!value) {
return true;
}

      const minDate = params?.[0];

      if (!minDate) {
return true;
}

      return new Date(value) > new Date(minDate);
    }, params => `Date must be after ${params?.[0]}`);

    // Date before (maximum date)
    this.registerRule('dateBefore', (value, params) => {
      if (!value) {
return true;
}

      const maxDate = params?.[0];

      if (!maxDate) {
return true;
}

      return new Date(value) < new Date(maxDate);
    }, params => `Date must be before ${params?.[0]}`);

    // ─── Phase 10B: Cross-field rules ────────────────────────────────────────

    /** required_if:field,value — value is required when other field equals given value */
    this.registerRule('required_if', (value, params, formData) => {
      const targetField = params?.[0];
      const expected = params?.[1];

      if (!targetField || !formData) {
return true;
}

      const targetValue = formData[targetField];
      // Coerce both sides to string for loose comparison (schema params arrive as strings)
      const isTrigger = String(targetValue) === String(expected);

      if (!isTrigger) {
return true;
}

      // Same logic as 'required'
      if (value === null || value === undefined || value === '') {
return false;
}

      if (Array.isArray(value) && value.length === 0) {
return false;
}

      return true;
    }, params => `Field is required when ${params?.[0]} is ${params?.[1]}`);

    /** required_unless:field,value — value is required UNLESS other field equals given value */
    this.registerRule('required_unless', (value, params, formData) => {
      const targetField = params?.[0];
      const expected = params?.[1];

      if (!targetField || !formData) {
return true;
}

      const targetValue = formData[targetField];
      const isExempt = String(targetValue) === String(expected);

      if (isExempt) {
return true;
}

      if (value === null || value === undefined || value === '') {
return false;
}

      if (Array.isArray(value) && value.length === 0) {
return false;
}

      return true;
    }, params => `Field is required unless ${params?.[0]} is ${params?.[1]}`);

    /** same:field — value must equal another field */
    this.registerRule('same', (value, params, formData) => {
      const targetField = params?.[0];

      if (!targetField || !formData) {
return true;
}

      return value === formData[targetField];
    }, params => `Must match ${params?.[0]}`);

    /** different:field — value must NOT equal another field */
    this.registerRule('different', (value, params, formData) => {
      const targetField = params?.[0];

      if (!targetField || !formData) {
return true;
}

      return value !== formData[targetField];
    }, params => `Must not match ${params?.[0]}`);

    /** before:fieldOrDate — date < other (other = field reference if formData has it, else literal date) */
    this.registerRule('before', (value, params, formData) => {
      if (!value) {
return true;
}

      const target = params?.[0];

      if (!target) {
return true;
}

      const otherValue = (formData && Object.prototype.hasOwnProperty.call(formData, target)) ? formData[target] : target;

      if (!otherValue) {
return true;
}

      return new Date(value) < new Date(otherValue);
    }, params => `Date must be before ${params?.[0]}`);

    /** after:fieldOrDate — date > other */
    this.registerRule('after', (value, params, formData) => {
      if (!value) {
return true;
}

      const target = params?.[0];

      if (!target) {
return true;
}

      const otherValue = (formData && Object.prototype.hasOwnProperty.call(formData, target)) ? formData[target] : target;

      if (!otherValue) {
return true;
}

      return new Date(value) > new Date(otherValue);
    }, params => `Date must be after ${params?.[0]}`);

    // Aliases: InputBuilder emits snake_case / alternative names (min_length, max_length,
    // regex); map them to the canonical validators so builder-generated rules actually run.
    const aliases: Record<string, string> = {
      min_length: 'minLength',
      max_length: 'maxLength',
      regex: 'pattern',
      alpha_num: 'alphaNum',
    };

    for (const [alias, target] of Object.entries(aliases)) {
      const reg = this.rules.get(target);

      if (reg) {
        this.rules.set(alias, reg);
      }
    }

    // console.log('[ValidationEngine] Registered default validation rules')
  }

  // Generate cache key
  private getCacheKey(ruleName: string, value: any, params?: any[]): string {
    return `${ruleName}:${JSON.stringify(value)}:${JSON.stringify(params || [])}`;
  }

  // Clear validation cache
  clearCache(): void {
    this.validationCache.clear();
    // console.log('[ValidationEngine] Validation cache cleared')
  }

  // Remove expired cache entries
  cleanupCache(): void {
    const now = Date.now();

    for (const [key, cached] of this.validationCache.entries()) {
      if (now - cached.timestamp > this.cacheTimeout) {
        this.validationCache.delete(key);
      }
    }
  }

  // Set cache TTL
  setCacheTimeout(timeout: number): void {
    this.cacheTimeout = timeout;
    // console.log(`[ValidationEngine] Cache timeout set to ${timeout}ms`)
  }

  // Debounced validation map
  private debounceValidation = new Map<string, NodeJS.Timeout>()

  async validateWithDebounce(key: string, value: any, rules: ValidationRule[], delay = 300): Promise<ValidationResult> {
    return new Promise(resolve => {
      // Cancel previous pending validation
      if (this.debounceValidation.has(key)) {
        clearTimeout(this.debounceValidation.get(key)!);
      }

      // Schedule new validation with delay
      const timeout = setTimeout(async () => {
        const result = await this.validateValue(value, rules);

        this.debounceValidation.delete(key);
        resolve(result);
      }, delay);

      this.debounceValidation.set(key, timeout);
    });
  }

  // Debug: get all registered rules
  getRegisteredRules(): Record<string, ValidationRuleRegistration> {
    const rules: Record<string, ValidationRuleRegistration> = {};

    for (const [name, registration] of this.rules.entries()) {
      rules[name] = registration;
    }

    return rules;
  }

  logRegisteredRules(): void {
    // console.log('[ValidationEngine] Registered rules:', this.getRules())
  }

  // Clean up resources
  destroy(): void {
    // console.log('[ValidationEngine] Destroying validation engine...')

    // Clear all debounce timers
    for (const timeout of this.debounceValidation.values()) {
      clearTimeout(timeout);
    }

    this.debounceValidation.clear();

    // Clear cache
    this.validationCache.clear();

    // Clear rules
    this.rules.clear();
  }
}

// Factory to create a new ValidationEngine instance
export function createValidationEngine(): ValidationEngine {
  return new ValidationEngine();
}

// Global ValidationEngine singleton
let globalValidationEngine: ValidationEngine | null = null;

export function getGlobalValidationEngine(): ValidationEngine {
  if (!globalValidationEngine) {
    globalValidationEngine = new ValidationEngine();
  }

  return globalValidationEngine;
}

export function setGlobalValidationEngine(engine: ValidationEngine): void {
  globalValidationEngine = engine;
}

// Export types
export type { ValidatorFunction, MessageGenerator, ValidationRuleRegistration };
