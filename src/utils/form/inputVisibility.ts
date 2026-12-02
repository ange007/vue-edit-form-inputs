import { evalCondition, evalLegacyCondition } from '../../schema/conditions';

export interface VisibilityCtx {
  getData: () => Record<string, any>;
  getInputValue: (key: string) => any;
}

/**
 * Whether a field is shown: `hidden: true` hides it, `visible` is a condition (boolean, expression
 * string, rule map or function - see schema/conditions.ts), and the older `condition` key is read
 * when `visible` is absent. A field with none of them is shown.
 */
export function isVisible(input: any, ctx: VisibilityCtx): boolean {
  if (!input) {
    return false;
  }

  if (!input.getOption) {
    return !input.hasCondition || !input.hasCondition();
  }

  if (input.getOption('hidden') === true) {
    return false;
  }

  const visibleIf = input.getOption('visible');

  if (visibleIf !== undefined && visibleIf !== null && visibleIf !== '') {
    return evalCondition(visibleIf, ctx, true);
  }

  return evalLegacyCondition(input.getOption('condition'), ctx);
}
