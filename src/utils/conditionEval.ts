/**
 * Shared condition evaluator for visibility rules and conditional logic.
 *
 * Used by:
 *  - useEditFormInputs.isVisible (per-input `visible: { field: rule }`)
 *  - SwitchSection (`conditionalField` + `conditionalValue` + `conditionalOperator`)
 */

export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'greater_than'
  | 'less_than'
  | 'empty'
  | 'not_empty'

export interface ConditionRule {
  value: any
  operator?: ConditionOperator
}

/**
 * Evaluate a single rule against an actual field value.
 *
 * @param actual The value of the target field (from form data)
 * @param expected Expected value to compare against
 * @param operator Comparison operator (defaults to 'equals')
 */
export function evaluateCondition(
  actual: any,
  expected: any,
  operator: ConditionOperator = 'equals'
): boolean {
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
      return actual === expected;
  }
}

/**
 * Normalize a single rule from various legacy formats into { value, operator }.
 *
 * Accepts:
 *   - primitive (e.g. `5`, `'admin'`, `true`) → { value: <primitive>, operator: 'equals' }
 *   - object { value, operator } → as-is
 *   - object without `value` field but with operator-only (e.g. { operator: 'not_empty' }) → { value: undefined, operator }
 */
export function normalizeRule(rule: any): ConditionRule {
  if (rule !== null && typeof rule === 'object' && !Array.isArray(rule) && 'operator' in rule) {
    return { value: rule.value, operator: rule.operator || 'equals' };
  }

  return { value: rule, operator: 'equals' };
}
