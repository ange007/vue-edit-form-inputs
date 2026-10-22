import { evaluateCondition, normalizeRule } from '../../utils/conditionEval';
import { evaluateExpression, isExpression } from '../../utils/expressionEval';

export interface VisibilityCtx {
  getData: () => Record<string, any>
  getInputValue: (key: string) => any
}

export function isVisible(input: any, ctx: VisibilityCtx): boolean {
  if (!input) {
    return false;
  }

  if (!input.getOption) {
    return !input.hasCondition || !input.hasCondition();
  }

  const visibleIf = input.getOption('visible');

  // Phase 10A: string expression — evaluate against full form data
  if (isExpression(visibleIf)) {
    return evaluateExpression(visibleIf, ctx.getData());
  }

  if (visibleIf && typeof visibleIf === 'object') {
    return evaluateVisibilityRules(visibleIf, ctx.getInputValue);
  }

  return !input.hasCondition || !input.hasCondition();
}

// Each entry in `visible` is { fieldKey: rule } where rule is either:
//   - primitive (legacy `equals` shortcut)
//   - { value, operator } single rule
//   - array of either of the above (any-match)
// ALL fieldKey entries must match (AND); each entry's array of rules is OR.
function evaluateVisibilityRules(
  visibleIf: Record<string, any>,
  getInputValue: (key: string) => any
): boolean {
  for (const fieldKey of Object.keys(visibleIf)) {
    if (!evaluateFieldRules(fieldKey, visibleIf[fieldKey], getInputValue)) {
      return false;
    }
  }

  return true;
}

function evaluateFieldRules(
  fieldKey: string,
  rawRules: any,
  getInputValue: (key: string) => any
): boolean {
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
    if (operator === 'empty' || operator === 'not_empty') {
      if (evaluateCondition(itemValue, value, operator)) {
        return true;
      }
    }
  }

  return false;
}
