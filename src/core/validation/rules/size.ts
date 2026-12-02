import type { RegisterRule } from '../types';
import { fieldIsNumeric, isEmptyValue, valueMagnitude } from '../helpers';

/**
 * Nothing to measure: null/undefined/blank string/empty object. An EMPTY ARRAY is not skipped: its size
 * is 0, so `array|min:2` fails on an empty list (Laravel semantics) instead of passing as "absent".
 */
const isSkippedValue = (value: any): boolean => !Array.isArray(value) && isEmptyValue(value);

/** `min`, `max` and `between` — length-vs-value size rules (a string counts characters, an array its items). */
export function registerSizeRules(register: RegisterRule): void {
  // Minimum size. Laravel semantics: a string value counts characters, a
  // numeric value (or a value on a numeric-type field) compares its value, an array
  // counts its items (valueMagnitude).
  // A non-numeric bound (Number.isNaN) is skipped (returns true), not an error.
  register(
    'min',
    (value, params, _formData, ctx) => {
      const min = Number(params?.[0]);

      if (isSkippedValue(value) || params?.[0] === undefined || Number.isNaN(min)) {
        return true;
      }

      const magnitude = valueMagnitude(value, fieldIsNumeric(ctx));

      return magnitude !== null && magnitude >= min;
    },
    params => `Minimum value is ${params?.[0]}`
  );

  register(
    'max',
    (value, params, _formData, ctx) => {
      const max = Number(params?.[0]);

      if (isSkippedValue(value) || params?.[0] === undefined || Number.isNaN(max)) {
        return true;
      }

      const magnitude = valueMagnitude(value, fieldIsNumeric(ctx));

      return magnitude !== null && magnitude <= max;
    },
    params => `Maximum value is ${params?.[0]}`
  );

  // Value between two bounds, inclusive. Same length-vs-value semantics as
  // `min`/`max`; params arrive from the parser as strings ('between:1,10').
  register(
    'between',
    (value, params, _formData, ctx) => {
      const low = Number(params?.[0]);
      const high = Number(params?.[1]);

      if (
        isSkippedValue(value) ||
        params?.[0] === undefined ||
        params?.[1] === undefined ||
        Number.isNaN(low) ||
        Number.isNaN(high)
      ) {
        return true;
      }

      const magnitude = valueMagnitude(value, fieldIsNumeric(ctx));

      return magnitude !== null && magnitude >= low && magnitude <= high;
    },
    params => `The value must be between ${params?.[0]} and ${params?.[1]}`
  );
}
