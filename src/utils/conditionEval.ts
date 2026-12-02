/** Shared condition evaluator for visibility rules (useEditFormInputs.isVisible) and SwitchSection. */
import { isDev } from './env';

export type ConditionOperator =
  'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than' | 'empty' | 'not_empty';

const warnedOperators = new Set<string>();

export interface ConditionRule {
  value: any;
  operator?: ConditionOperator;
}

export function evaluateCondition(actual: any, expected: any, operator: ConditionOperator = 'equals'): boolean {
  switch (operator) {
    case 'equals':
      return actual === expected;
    case 'not_equals':
      return actual !== expected;
    case 'contains':
      if (Array.isArray(actual)) {
        return actual.includes(expected);
      }

      return String(actual ?? '').includes(String(expected ?? ''));
    case 'not_contains':
      if (Array.isArray(actual)) {
        return !actual.includes(expected);
      }

      return !String(actual ?? '').includes(String(expected ?? ''));
    case 'greater_than':
      return Number(actual) > Number(expected);
    case 'less_than':
      return Number(actual) < Number(expected);
    case 'empty':
      if (actual === null || actual === undefined || actual === '') {
        return true;
      }

      if (Array.isArray(actual)) {
        return actual.length === 0;
      }

      if (typeof actual === 'object') {
        return Object.keys(actual).length === 0;
      }

      return false;
    case 'not_empty':
      return !evaluateCondition(actual, expected, 'empty');
    default:
      // An unknown operator keeps comparing with `===` (existing schemas rely on it), but a typo is reported once.
      if (isDev() && !warnedOperators.has(String(operator))) {
        warnedOperators.add(String(operator));
        console.warn(`[vue-edit-form-inputs] Unknown condition operator "${String(operator)}"; comparing with equals.`);
      }

      return actual === expected;
  }
}

/** Normalize a legacy rule (primitive, `{ value, operator }` or operator-only) into `{ value, operator }`. */
export function normalizeRule(rule: any): ConditionRule {
  if (rule !== null && typeof rule === 'object' && !Array.isArray(rule) && 'operator' in rule) {
    return { value: rule.value, operator: rule.operator || 'equals' };
  }

  return { value: rule, operator: 'equals' };
}
