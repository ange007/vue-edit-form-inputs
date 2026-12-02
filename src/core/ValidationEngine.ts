import { IValidationEngine, IBaseEditFormInput, TBaseFormInputSchema } from '../types/interfaces';
import { ValidationRule, ValidationResult } from '../types';
import { getLogger } from '../utils/Logger';
import { isDev } from '../utils/env';
import { get } from '../utils/object';
import { parseRules, hasRequiredRule } from './ruleParser';
import { evalCondition, dataConditionCtx } from '../schema/conditions';
import type {
  RuleContext,
  ValidatorFunction,
  MessageGenerator,
  ValidationRuleRegistration,
  RegisterRule
} from './validation/types';
import { isPlainObject, isValueRequired } from './validation/helpers';
import type { RequiredRuleOptions } from './validation/helpers';
import { warnUnknownRule } from './validation/unknownRule';
import { registerPresenceRules } from './validation/rules/presence';
import { registerSizeRules } from './validation/rules/size';
import { registerFormatRules } from './validation/rules/format';
import { registerDateRules } from './validation/rules/date';
import { registerConfirmedRule, registerCrossFieldRules } from './validation/rules/crossField';

// Re-exported from ./validation so imports from this entry point keep working.
export type { RuleContext };
export type { RequiredRuleOptions };
export { isPlainObject, isValueRequired };

/** What an unknown rule name does: 'warn' (default, passes), 'error' (the field is invalid), 'ignore'. */
export type UnknownRuleMode = 'warn' | 'error' | 'ignore';

/** A per-form rule: `(value, params, ctx) => true | string | Promise<true | string>`; a string is the failure message. */
export type FormRuleFunction = (
  value: any,
  params: any[],
  ctx: RuleContext
) => boolean | string | null | undefined | Promise<boolean | string | null | undefined>;

/** A per-form rule as a function, or as `{ validate, message?, async? }`. */
export type FormRule =
  FormRuleFunction | { validate: FormRuleFunction; message?: string | MessageGenerator; async?: boolean };

export type FormRules = Record<string, FormRule>;

// One warning per unknown rule name for the page, however many forms and fields use it.
const warnedUnknownRules = new Set<string>();

/** Forget which unknown rules were already warned about (tests). */
export function resetUnknownRuleWarnings(): void {
  warnedUnknownRules.clear();
}

export class ValidationEngine implements IValidationEngine {
  private rules: Map<string, ValidationRuleRegistration> = new Map();

  private validationCache: Map<string, { result: boolean | string; timestamp: number }> = new Map();

  private cacheTimeout = 5000;

  private unknownRuleMode: UnknownRuleMode = 'warn';

  // Optional i18n hook for translating rule messages
  private i18nT: ((key: string, params?: any[]) => string) | null = null;

  // The form's languages, read at validation time (EditFormInputs: its form languages, inherited by nested forms)
  private langListProvider: (() => string[] | null | undefined) | null = null;

  constructor() {
    this.registerDefaultRules();
  }

  /** Connect form-level i18n: getMessage() consults it before the built-in rule messages. */
  setI18n(t: (key: string, params?: any[]) => string): void {
    this.i18nT = t;
  }

  /** Where rules read the form's languages (`required:all` checks them and the message names the missing ones). */
  setLangListProvider(provider: (() => string[] | null | undefined) | null): void {
    this.langListProvider = provider;
  }

  /** What an unknown rule name does ('warn' by default). */
  setUnknownRuleMode(mode: UnknownRuleMode | null | undefined): void {
    this.unknownRuleMode = mode === 'error' || mode === 'ignore' ? mode : 'warn';
  }

  getUnknownRuleMode(): UnknownRuleMode {
    return this.unknownRuleMode;
  }

  /**
   * Register the rules a form carries (prop `rules`): each is `(value, params, ctx) => true | string | Promise`
   * (a string is the failure message) or `{ validate, message?, async? }`. They live on this engine only.
   */
  registerFormRules(rules: FormRules | null | undefined): void {
    for (const [name, rule] of Object.entries(rules || {})) {
      const fn = typeof rule === 'function' ? rule : rule && rule.validate;

      if (typeof fn !== 'function') {
        continue;
      }

      const message = typeof rule === 'object' && rule.message ? rule.message : undefined;
      const isAsync = typeof rule === 'object' && !!rule.async;

      // The engine's validator contract is (value, params, formData, ctx); the answer is passed through
      // so a string reaches validateValue as the message.
      this.rules.set(name, {
        validator: ((value: any, params: any[] = [], _formData: any, ctx: RuleContext = {}) =>
          fn(value, params, ctx)) as any,
        message: message || `Field is invalid (${name})`,
        async: isAsync
      });
    }
  }

  registerRule(
    name: string,
    validator: ValidatorFunction,
    message?: string | MessageGenerator,
    options: { async?: boolean } = {}
  ): void {
    if (this.rules.has(name)) {
      getLogger().warn('core', String(`[ValidationEngine] Rule '${name}' is already registered. Overriding...`));
    }

    const registration: ValidationRuleRegistration = {
      validator,
      message: message || `Field is invalid (${name})`,
      async: options.async || false
    };

    this.rules.set(name, registration);
  }

  unregisterRule(name: string): void {
    if (this.rules.has(name)) {
      this.rules.delete(name);
    } else {
      getLogger().warn('core', String(`[ValidationEngine] Rule '${name}' is not registered`));
    }
  }

  hasRule(name: string): boolean {
    return this.rules.has(name);
  }

  getRules(): string[] {
    return Array.from(this.rules.keys());
  }

  // `formData` enables cross-field rules (required_if, same, ...); `inputSchema` lets rules (required) see the
  // input's own configuration (availableLanguages + requiredAllLanguages for multilang objects).
  // `rules` may be any Laravel-style shape; ruleParser normalizes all of them.
  async validateValue(
    value: any,
    rules: any,
    formData?: Record<string, any>,
    inputSchema?: TBaseFormInputSchema | null
  ): Promise<ValidationResult> {
    const errors: string[] = [];
    const parsedRules = parseRules(rules, { isKnownRule: name => this.hasRule(name) });

    for (const rule of parsedRules) {
      try {
        const detail: string[] = [];
        const outcome = await this.validateSingleRule(value, rule, formData, inputSchema, detail);

        if (outcome !== true) {
          // A rule function may answer with its own message (a string).
          const message =
            typeof outcome === 'string' && outcome !== '' ? outcome : this.getMessage(rule.name, rule.params);

          // An explicit message of the schema is kept as it is; the built-in one may carry a detail.
          errors.push(rule.message || (detail.length > 0 ? `${message} (${detail.join('; ')})` : message));
        }
      } catch (error) {
        getLogger().error('core', String(`[ValidationEngine] Error validating rule '${rule.name}'`), error);
        errors.push(`Validation error: ${rule.name}`);
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // A rule's answer: true = valid, false = invalid, a string = invalid with that message.
  private async validateSingleRule(
    value: any,
    rule: ValidationRule,
    formData?: Record<string, any>,
    inputSchema?: TBaseFormInputSchema | null,
    detail: string[] = []
  ): Promise<boolean | string> {
    if (typeof rule.validator === 'function') {
      const answer = await rule.validator(value, {
        inputSchema: inputSchema || null,
        options: (inputSchema && inputSchema.options) || null,
        formData,
        langList: this.langListProvider ? this.langListProvider() || undefined : undefined,
        addMessageDetail: (text: string) => {
          detail.push(text);
        }
      });

      return answer === true ? true : typeof answer === 'string' ? answer : false;
    }

    if (!this.hasRule(rule.name)) {
      return this.unknownRuleOutcome(rule.name);
    }

    const registration = this.rules.get(rule.name)!;

    if (registration.async) {
      const cacheKey = this.getCacheKey(rule.name, value, rule.params);
      const cached = this.validationCache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
        return cached.result;
      }
    }

    try {
      const ctx: any = {
        inputSchema: inputSchema || null,
        options: (inputSchema && inputSchema.options) || null,
        formData,
        langList: this.langListProvider ? this.langListProvider() || undefined : undefined,
        addMessageDetail: (text: string) => {
          detail.push(text);
        }
      };

      const result: boolean | string = await registration.validator(value, rule.params, formData, ctx);
      const outcome: boolean | string = result === true ? true : typeof result === 'string' ? result : false;

      if (registration.async) {
        const cacheKey = this.getCacheKey(rule.name, value, rule.params);

        this.validationCache.set(cacheKey, {
          result: outcome,
          timestamp: Date.now()
        });
      }

      return outcome;
    } catch (error) {
      getLogger().error('core', String(`[ValidationEngine] Error in validator '${rule.name}'`), error);

      return false;
    }
  }

  // An unknown rule name: a typo must not pass in silence.
  private unknownRuleOutcome(name: string): boolean {
    if (this.unknownRuleMode === 'ignore') {
      return true;
    }

    if (this.unknownRuleMode === 'warn') {
      if (!warnedUnknownRules.has(name) && isDev()) {
        warnedUnknownRules.add(name);
        warnUnknownRule(name);
      }

      return true;
    }

    return false;
  }

  async validateInput(
    input: IBaseEditFormInput,
    value: any,
    formData?: Record<string, any>
  ): Promise<ValidationResult> {
    const inputSchema: TBaseFormInputSchema | null = typeof input.toObject === 'function' ? input.toObject() : null;
    const rules = this.withRequiredFlag(input.getValidationRules(), inputSchema, formData);

    return this.validateValue(value, rules, formData, inputSchema);
  }

  // The `required` flag of the schema is a rule too: `required: true`, or a condition on the form data
  // (`required: "a === 'x'"`, a rule map, a function) that holds now, adds the `required` rule unless the field has it.
  private withRequiredFlag(rules: any[], schema: TBaseFormInputSchema | null, formData?: Record<string, any>): any[] {
    if (!schema) {
      return rules;
    }

    const options: any = schema.options;
    const flag =
      options && !Array.isArray(options) && options.required !== undefined ? options.required : schema.required;

    if (flag === undefined || flag === null || flag === false || hasRequiredRule(rules)) {
      return rules;
    }

    return evalCondition(flag, dataConditionCtx(formData), false)
      ? [...rules, { name: 'required', params: [] }]
      : rules;
  }

  async validateForm(
    inputs: IBaseEditFormInput[],
    data: Record<string, any>
  ): Promise<{ valid: boolean; errors: Record<string, string[]> }> {
    const errors: Record<string, string[]> = {};
    let valid = true;

    const validationPromises = inputs.map(async input => {
      const key = input.getKey();
      let value = data[key];

      if ((value === undefined || value === null) && typeof key === 'string' && key.includes('.')) {
        // A dotted key is not a literal property name: the value lives at data.a.b, not
        // data['a.b']. Read the path directly.
        value = get(data, key);
      }

      try {
        // Full form data lets cross-field rules resolve other fields
        const result = await this.validateInput(input, value, data);

        if (!result.valid) {
          errors[key] = result.errors;
          valid = false;
        }
      } catch (error) {
        getLogger().error('core', String(`[ValidationEngine] Error validating input '${key}'`), error);
        errors[key] = ['Validation error'];
        valid = false;
      }
    });

    await Promise.all(validationPromises);

    return { valid, errors };
  }

  setMessage(rule: string, message: string | MessageGenerator): void {
    if (this.hasRule(rule)) {
      const registration = this.rules.get(rule)!;

      registration.message = message;
    } else {
      getLogger().warn('core', String(`[ValidationEngine] Cannot set message for unknown rule: ${rule}`));
    }
  }

  getMessage(rule: string, params?: any[]): string {
    if (!this.hasRule(rule)) {
      return `Unknown validation rule: ${rule}`;
    }

    // i18n lookup wins when set and has a translation for this rule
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

    if (params && params.length > 0) {
      return message.replace(/\{(\d+)\}/g, (match, index) => {
        const paramIndex = parseInt(index);

        return params[paramIndex] !== undefined ? String(params[paramIndex]) : match;
      });
    }

    return message;
  }

  private registerDefaultRules(): void {
    const register: RegisterRule = (name, validator, message) => this.registerRule(name, validator, message);

    registerPresenceRules(register);
    registerSizeRules(register);
    registerFormatRules(register);
    registerConfirmedRule(register);
    registerDateRules(register);
    registerCrossFieldRules(register);
    this.registerRuleAliases();
  }

  // Aliases: InputBuilder emits snake_case / alternative names (min_length, max_length,
  // regex); map them to the canonical validators so builder-generated rules actually run.
  private registerRuleAliases(): void {
    const aliases: Record<string, string> = {
      min_length: 'minLength',
      max_length: 'maxLength',
      regex: 'pattern',
      alpha_num: 'alphaNum'
    };

    for (const [alias, target] of Object.entries(aliases)) {
      const reg = this.rules.get(target);

      if (reg) {
        this.rules.set(alias, reg);
      }
    }
  }

  private getCacheKey(ruleName: string, value: any, params?: any[]): string {
    return `${ruleName}:${JSON.stringify(value)}:${JSON.stringify(params || [])}`;
  }

  clearCache(): void {
    this.validationCache.clear();
  }

  cleanupCache(): void {
    const now = Date.now();

    for (const [key, cached] of this.validationCache.entries()) {
      if (now - cached.timestamp > this.cacheTimeout) {
        this.validationCache.delete(key);
      }
    }
  }

  setCacheTimeout(timeout: number): void {
    this.cacheTimeout = timeout;
  }

  getRegisteredRules(): Record<string, ValidationRuleRegistration> {
    const rules: Record<string, ValidationRuleRegistration> = {};

    for (const [name, registration] of this.rules.entries()) {
      rules[name] = registration;
    }

    return rules;
  }

  logRegisteredRules(): void {
    // intentionally empty: debug hook kept for API compatibility
  }

  destroy(): void {
    this.validationCache.clear();

    // The rule registry is kept: a validation still in flight when the form unmounts (submit(),
    // then the page changes) finishes against the same rules instead of finding none and warning
    // "Unknown validation rule" for built-ins. The engine belongs to one form and is collected with it.
  }
}

export function createValidationEngine(): ValidationEngine {
  return new ValidationEngine();
}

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

export type { ValidatorFunction, MessageGenerator, ValidationRuleRegistration };
