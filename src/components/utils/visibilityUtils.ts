/**
 * Utility functions for input visibility and error handling
 */
import _ from 'lodash';

export function isVisible(input: any, currentData: Record<string, any>): boolean {
  if (!input) {
    console.error('[EditFormInputs] isVisible: Invalid input', input);

    return false;
  }

  if (input.getOption) {
    const visibleIf = input.getOption('visible');

    if (visibleIf && typeof visibleIf === 'object') {
      const rulesCounter = Object.keys(visibleIf).length;
      let trueRuleCounter = 0;

      for (const itemKey in visibleIf) {
        let currentRule = visibleIf[itemKey];

        if (!Array.isArray(currentRule)) {
          currentRule = [currentRule];
        }

        for (const ruleValue of currentRule) {
          const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;
          const itemValue = lodashRef.get(currentData, itemKey);

          if ((typeof itemValue !== 'undefined' && ruleValue === itemValue) ||
              (typeof itemValue === 'undefined' && ruleValue === false)) {
            trueRuleCounter++;
          }
        }
      }

      return (trueRuleCounter === rulesCounter);
    }
  }

  if (!input.hasCondition || !input.hasCondition()) {
    return true;
  }

  return input.checkCondition ? input.checkCondition(currentData) : true;
}

export function hasErrors(input: any, errors: Record<string, string[]>): boolean {
  const key = input.getKey ? input.getKey() : '';

  return errors[key] && errors[key].length > 0;
}

export function getErrorMessage(input: any, errors: Record<string, string[]>): string {
  const key = input.getKey ? input.getKey() : '';

  return errors[key] ? errors[key][0] : '';
}
