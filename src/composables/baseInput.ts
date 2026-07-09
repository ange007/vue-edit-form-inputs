/**
 * Base mixin for all inputs
 * Contains shared props, emits and methods
 */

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
  adapter: {
    type: String,
    default: 'native',
    validator(value: string) {
      // Dynamic validation — check against the component's availableAdapters
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore - this is available in validator context
      if (this && this.$options) {
        // Try to get availableAdapters from data
        const dataFn = this.$options.data;

        if (typeof dataFn === 'function') {
          try {
            const data = dataFn.call(this);

            if (data && data.availableAdapters) {
              const available = Object.keys(data.availableAdapters);
              const isValid = available.includes(value);

              if (!isValid) {
                console.warn(`[BaseInputMixin] Invalid adapter "${value}". Available: ${available.join(', ')}`);
              }

              return isValid;
            }
          } catch (e) {
            // Fallback if data() is not yet available
          }
        }
      }

      // Fallback — allow all base adapters
      const baseAdapters = ['bootstrap', 'vuetify', 'native', 'quasar', 'element-plus', 'tailwind'];

      return baseAdapters.includes(value);
    }
  }
};

export const baseInputEmits = ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'];

/**
 * Generates a unique ID for an input
 */
export function generateInputId(prefix = 'input'): string {
  return `${prefix}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Creates a computed for selecting the adapter
 */
export function createAdapterComputed(adapters: Record<string, unknown>, adapterProp: string): unknown {
  return adapters[adapterProp] || null;
}

/**
 * Base event handlers for inputs
 */
export function createBaseInputHandlers(emit: (event: string, ...args: unknown[]) => void): Record<string, (...args: unknown[]) => void> {
  return {
    handleInput(value: unknown): void {
      emit('update:modelValue', value);
      emit('input', value);
    },

    handleChange(value: unknown): void {
      emit('change', value);
    },

    handleBlur(event?: Event): void {
      emit('blur', event);
    },

    handleFocus(event?: Event): void {
      emit('focus', event);
    },

    handleError(error: unknown): void {
      emit('error', error);
    },

    // For native inputs
    handleInputEvent(event: Event): void {
      const target = event.target as HTMLInputElement;
      const value = target.value;

      this.handleInput(value);
    },

    handleChangeEvent(event: Event): void {
      const target = event.target as HTMLInputElement;
      const value = target.value;

      this.handleChange(value);
    }
  };
}

/**
 * Default export - Vue mixin object
 */
export default {
  props: baseInputProps,
  emits: baseInputEmits,

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  methods: {
    ...createBaseInputHandlers(function(this: any, event: string, ...args: unknown[]) {
      this.$emit(event, ...args);
    })
  }
};
