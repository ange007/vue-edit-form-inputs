/**
 * Helpers for UI framework adapters
 */

import { computed, ComputedRef } from 'vue';

/**
 * Base props shared by all adapters
 */
export const baseAdapterProps = {
  id: {
    type: String,
    default: ''
  },
  modelValue: {
    type: [String, Number, Boolean, Array, Object, null],
    default: null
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
  errorMessage: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    default: ''
  },
  // Universal input label — several adapter templates (vuetify, …) bind :label,
  // so it belongs in the shared adapter prop set (was previously missing → TS errors
  // in every adapter that referenced it).
  label: {
    type: String,
    default: ''
  }
};

export const baseAdapterEmits = ['update:modelValue', 'change', 'input', 'blur', 'focus'];

/**
 * Creates computed CSS classes for an input with error state support
 */
export function useInputClasses(
  baseClass: string | string[],
  errorMessage: ComputedRef<string> | string
): ComputedRef<(string | Record<string, boolean>)[]> {
  return computed(() => {
    const classes = Array.isArray(baseClass) ? [...baseClass] : [baseClass];
    const hasError = typeof errorMessage === 'string'
      ? !!errorMessage
      : !!errorMessage.value;

    return [
      ...classes,
      { 'is-invalid': hasError }
    ];
  });
}

/**
 * Extracts a value from a DOM Event OR returns the value directly.
 * Bootstrap Vue / Vuetify emit values, not DOM Events — handled here.
 */
export function extractInputValue(eventOrValue: any): unknown {
  if (
    eventOrValue !== null &&
    eventOrValue !== undefined &&
    typeof eventOrValue === 'object' &&
    'target' in eventOrValue &&
    eventOrValue.target !== null &&
    'value' in eventOrValue.target
  ) {
    const target = eventOrValue.target as HTMLInputElement;

    if (target.type === 'checkbox') {
return target.checked;
}

    if (target.type === 'number' || target.type === 'range') {
return parseFloat(target.value) || 0;
}

    return target.value;
  }

  return eventOrValue;
}

/**
 * Creates standard event handlers for adapters.
 * Supports both native DOM Events (event.target.value) and plain values
 * (emitted by Bootstrap Vue / Vuetify instead of native events).
 */
export function createAdapterHandlers(emit: (event: string, ...args: unknown[]) => void): Record<string, (eventOrValue: any) => void> {
  return {
    handleInput(eventOrValue: any): void {
      const value = extractInputValue(eventOrValue);

      emit('update:modelValue', value);
      emit('input', value);
    },

    handleChange(eventOrValue: any): void {
      const value = extractInputValue(eventOrValue);

      emit('change', value);
    },

    handleBlur(event: Event): void {
      emit('blur', event);
    },

    handleFocus(event: Event): void {
      emit('focus', event);
    }
  };
}

/**
 * Creates handlers for custom values (not events)
 */
export function createValueHandlers(emit: (event: string, ...args: unknown[]) => void): Record<string, (value: unknown) => void> {
  return {
    handleInput(value: unknown): void {
      emit('update:modelValue', value);
      emit('input', value);
    },

    handleChange(value: unknown): void {
      emit('change', value);
    }
  };
}
