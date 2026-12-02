import { instanceId } from '../utils/uniqueId';

export const baseInputProps = {
  modelValue: {
    type: [String, Number, Boolean, Array, Object, null],
    default: null
  },
  label: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    default: ''
  },
  id: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  },
  required: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: ''
  },
  helpText: {
    type: String,
    default: ''
  },
  errorMessage: {
    type: String,
    default: ''
  },
  // The ids of the field's visible error text and help text (the form builds it: utils/form/inputProps
  // fieldDescribedBy). An input binds it as aria-describedby on its focusable control, or on the element with
  // role=radiogroup / group for a choice group.
  ariaDescribedby: {
    type: String,
    default: undefined
  },
  // Any adapter name is accepted: a field whose adapter pack was not imported renders its native markup, and the registry says which entry to import (adapters/components.ts).
  adapter: {
    type: String,
    default: 'native'
  }
};

/**
 * An id for an input that was given none: unique per component instance and identical on the
 * server and in the browser (see utils/uniqueId.ts), so there is no `Math.random()`.
 */
export function generateInputId(prefix = 'input'): string {
  return instanceId(prefix);
}

/** A text control's `value`: a string or a number as text, anything else (null, an object, a list) as empty. */
export function toTextValue(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}
