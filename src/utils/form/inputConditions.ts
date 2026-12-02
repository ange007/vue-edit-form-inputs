import { evalCondition, type ConditionCtx } from '../../schema/conditions';

/** The flags of a field that take a condition on the form data, like `visible` does. */
export const FLAG_KEYS = ['disabled', 'readonly', 'required'] as const;

/** A key of a field as written in its schema: `options.<key>` first, then the top level. */
export function readFieldKey(input: any, key: string): any {
  if (!input) {
    return undefined;
  }

  if (typeof input.getOption === 'function') {
    return input.getOption(key);
  }

  const schema = typeof input.toObject === 'function' ? input.toObject() : input.schema;

  if (!schema) {
    return undefined;
  }

  return schema.options && !Array.isArray(schema.options) && schema.options[key] !== undefined
    ? schema.options[key]
    : schema[key];
}

/** Whether a flag (`disabled`, `readonly`, `required`) of a field holds now, against the form data. */
export function resolveFieldFlag(input: any, key: (typeof FLAG_KEYS)[number], ctx: ConditionCtx): boolean {
  return evalCondition(readFieldKey(input, key), ctx, false);
}
