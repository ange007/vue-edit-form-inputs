/**
 * Conditions on the form data: the ONE evaluator behind `visible`, `disabled`, `readonly`,
 * `required` and the legacy `condition`.
 *
 * A condition is a boolean, an expression string (`"role === 'admin' && age > 18"`, the CSP-safe
 * recursive-descent parser of `expressionEval` - no eval, no `new Function`), a map
 * `{ fieldKey: rule | rule[] }` or a function `(data) => boolean`. Pure TypeScript.
 */
import { evaluateCondition, normalizeRule, type ConditionOperator } from '../utils/conditionEval';
import { evaluateExpression, isExpression } from '../utils/expressionEval';

/** What a condition reads: the form data, and one field's value by key. */
export interface ConditionCtx {
  getData: () => Record<string, any>;
  getInputValue: (key: string) => any;
}

/** A context over a plain data object (a dotted key reads the path). */
export function dataConditionCtx(data: Record<string, any> | null | undefined): ConditionCtx {
  const source = data || {};

  return {
    getData: () => source,
    getInputValue: (key: string) => {
      if (key in source) {
        return source[key];
      }

      return key
        .split('.')
        .reduce<any>((value, part) => (value === null || value === undefined ? undefined : value[part]), source);
    }
  };
}

/** A flag that holds without the form data: `true` (or a non-zero number). A condition is answered by the form, with its data. */
export function isStaticFlag(value: unknown): boolean {
  return value === true || (typeof value === 'number' && value !== 0);
}

/** True for the forms that need the form data to be evaluated (not a plain boolean). */
export function isConditionForm(value: unknown): boolean {
  return (
    typeof value === 'function' ||
    isExpression(value) ||
    (value !== null && typeof value === 'object' && !Array.isArray(value))
  );
}

// Each entry of a map is { fieldKey: rule } where rule is either:
//   - primitive (legacy `equals` shortcut)
//   - { value, operator } single rule
//   - array of either of the above (any-match)
// ALL fieldKey entries must match (AND); each entry's array of rules is OR.
function evaluateRuleMap(map: Record<string, any>, getInputValue: (key: string) => any): boolean {
  for (const fieldKey of Object.keys(map)) {
    if (!evaluateFieldRules(fieldKey, map[fieldKey], getInputValue)) {
      return false;
    }
  }

  return true;
}

function evaluateFieldRules(fieldKey: string, rawRules: any, getInputValue: (key: string) => any): boolean {
  const itemValue = getInputValue(fieldKey);
  const rules = Array.isArray(rawRules) ? rawRules : [rawRules];

  for (const raw of rules) {
    const { value, operator } = normalizeRule(raw);

    // Legacy quirk: when actual is undefined and expected is false (with equals), treat as match
    if (typeof itemValue === 'undefined' && operator === 'equals' && value === false) {
      return true;
    }

    if (typeof itemValue !== 'undefined' && evaluateCondition(itemValue, value, operator)) {
      return true;
    }

    // operator-only rules (e.g. `empty`, `not_empty`) work even when itemValue is undefined
    if ((operator === 'empty' || operator === 'not_empty') && evaluateCondition(itemValue, value, operator)) {
      return true;
    }
  }

  return false;
}

/**
 * Evaluate a condition. `fallback` is the answer when there is no condition (undefined, null, an
 * empty string) or its form is not one of the four.
 */
export function evalCondition(condition: unknown, ctx: ConditionCtx, fallback: boolean): boolean {
  if (condition === undefined || condition === null) {
    return fallback;
  }

  if (typeof condition === 'boolean') {
    return condition;
  }

  if (typeof condition === 'function') {
    try {
      return !!condition(ctx.getData());
    } catch (error) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('[vue-edit-form-inputs] A condition function threw, it counts as false:', error);
      }

      return false;
    }
  }

  if (typeof condition === 'string') {
    return isExpression(condition) ? evaluateExpression(condition, ctx.getData()) : fallback;
  }

  if (typeof condition === 'number') {
    return condition !== 0;
  }

  if (typeof condition === 'object' && !Array.isArray(condition)) {
    return evaluateRuleMap(condition as Record<string, any>, ctx.getInputValue);
  }

  return fallback;
}

const LEGACY_OPERATORS: Record<string, ConditionOperator> = {
  equals: 'equals',
  not_equals: 'not_equals',
  contains: 'contains',
  not_contains: 'not_contains',
  greater: 'greater_than',
  less: 'less_than',
  greater_than: 'greater_than',
  less_than: 'less_than',
  empty: 'empty',
  not_empty: 'not_empty'
};

/**
 * The schema's `condition` key (the documented, older form): `{ field, operator, value }` shows the
 * field while the comparison holds; `{ show, hide }` takes any condition form each - hidden when
 * `hide` holds, otherwise shown while `show` holds (shown when neither is given).
 */
export function evalLegacyCondition(condition: unknown, ctx: ConditionCtx): boolean {
  if (!condition || typeof condition !== 'object') {
    return true;
  }

  const spec = condition as Record<string, any>;

  if (typeof spec.field === 'string') {
    const operator = LEGACY_OPERATORS[String(spec.operator || 'equals')] || 'equals';

    return evaluateCondition(ctx.getInputValue(spec.field), spec.value, operator);
  }

  if (spec.hide !== undefined && evalCondition(spec.hide, ctx, false)) {
    return false;
  }

  return evalCondition(spec.show, ctx, true);
}
