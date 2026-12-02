// Validator function type. The 4th arg (rule context) carries the validated input's
// schema/options when the engine knows them, so `required` can honour the input's
// own requiredAllLanguages/languages for multilang objects.
export interface RuleContext {
  inputSchema?: any;
  options?: any;
  formData?: Record<string, any>;
  /** The form's languages (codes), when the form is multilingual: `required:all` checks them when the field names none. */
  langList?: string[];
  /** A rule that fails may add a detail to its message, e.g. the languages a multilang field misses: "This field is required (RU)". */
  addMessageDetail?: (text: string) => void;
}

export type ValidatorFunction = (
  value: any,
  params?: any[],
  formData?: Record<string, any>,
  ctx?: RuleContext
) => boolean | string | Promise<boolean | string>;

export type MessageGenerator = (params?: any[]) => string;

export interface ValidationRuleRegistration {
  validator: ValidatorFunction;
  message: string | MessageGenerator;
  async?: boolean;
}

/** Registers one rule on the engine; each rule-group module receives it. */
export type RegisterRule = (name: string, validator: ValidatorFunction, message?: string | MessageGenerator) => void;
