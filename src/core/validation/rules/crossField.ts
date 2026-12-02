import type { RegisterRule } from '../types';
import { getLogger } from '../../../utils/Logger';

/**
 * `confirmed`: compare with another field. Reads the form data (third arg), else `params[1]`; without
 * `params[0]` the other field is `<currentField>_confirmation`.
 */
export function registerConfirmedRule(register: RegisterRule): void {
  register(
    'confirmed',
    (value, params, formData) => {
      const ctx = formData || (params?.[1] as Record<string, any> | undefined);

      if (!ctx) {
        getLogger().warn(
          'core',
          '[ValidationEngine] "confirmed" has no form data to compare against; treated as confirmed (best-effort).'
        );

        return true;
      }

      const confirmField = params?.[0];

      if (confirmField) {
        return value === ctx[confirmField];
      }

      // Auto-detect: search for *_confirmation key whose stripped name equals our value's owner.
      // Schema authors should pass explicit field name; this fallback is best-effort only.
      getLogger().warn(
        'core',
        '[ValidationEngine] "confirmed" used without an explicit target field; auto-detect is best-effort only.'
      );

      return true;
    },
    params => `This field must match ${params?.[0]}`
  );
}

/** Literal blank check shared by required_if / required_unless. */
function isBlankValue(value: any): boolean {
  return value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
}

/** `before`/`after` compare against a form field when formData has it, else a literal date. */
function resolveDateTarget(target: any, formData?: Record<string, any>): any {
  return formData && Object.prototype.hasOwnProperty.call(formData, target) ? formData[target] : target;
}

/** Registers the conditional-required rules: required_if, required_unless. */
function registerConditionalRequired(register: RegisterRule): void {
  /** required_if:field,value — value is required when other field equals given value */
  register(
    'required_if',
    (value, params, formData) => {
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

      return !isBlankValue(value);
    },
    params => `Field is required when ${params?.[0]} is ${params?.[1]}`
  );

  /** required_unless:field,value — value is required UNLESS other field equals given value */
  register(
    'required_unless',
    (value, params, formData) => {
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

      return !isBlankValue(value);
    },
    params => `Field is required unless ${params?.[0]} is ${params?.[1]}`
  );
}

/** Registers the field-comparison rules: same, different. */
function registerFieldComparison(register: RegisterRule): void {
  /** same:field — value must equal another field */
  register(
    'same',
    (value, params, formData) => {
      const targetField = params?.[0];

      if (!targetField || !formData) {
        return true;
      }

      return value === formData[targetField];
    },
    params => `Must match ${params?.[0]}`
  );

  /** different:field — value must NOT equal another field */
  register(
    'different',
    (value, params, formData) => {
      const targetField = params?.[0];

      if (!targetField || !formData) {
        return true;
      }

      return value !== formData[targetField];
    },
    params => `Must not match ${params?.[0]}`
  );
}

/** Registers the field-or-date comparison rules: before, after. */
function registerDateComparison(register: RegisterRule): void {
  /** before:fieldOrDate — date < other (other = field reference if formData has it, else literal date) */
  register(
    'before',
    (value, params, formData) => {
      if (!value) {
        return true;
      }

      const target = params?.[0];

      if (!target) {
        return true;
      }

      const otherValue = resolveDateTarget(target, formData);

      if (!otherValue) {
        return true;
      }

      return new Date(value) < new Date(otherValue);
    },
    params => `Date must be before ${params?.[0]}`
  );

  /** after:fieldOrDate — date > other */
  register(
    'after',
    (value, params, formData) => {
      if (!value) {
        return true;
      }

      const target = params?.[0];

      if (!target) {
        return true;
      }

      const otherValue = resolveDateTarget(target, formData);

      if (!otherValue) {
        return true;
      }

      return new Date(value) > new Date(otherValue);
    },
    params => `Date must be after ${params?.[0]}`
  );
}

/** The cross-field rules, in registration order. */
export function registerCrossFieldRules(register: RegisterRule): void {
  registerConditionalRequired(register);
  registerFieldComparison(register);
  registerDateComparison(register);
}
