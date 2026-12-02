import { nextTick, onMounted, onUpdated, watch } from 'vue';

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
  // Ids of the field's visible error and help text (built by the form, see fieldDescribedBy): an adapter that
  // renders its own markup binds it as aria-describedby on its control instead of letting it land on its root.
  ariaDescribedby: {
    type: String,
    default: undefined
  },
  name: {
    type: String,
    default: ''
  },
  label: {
    type: String,
    default: ''
  }
};

/**
 * Binds aria-describedby on an element INSIDE a framework component whose own props cannot reach it (the
 * focusable part of a Bootstrap file input or spin button): `rootRef` is the component (or element), `selector`
 * finds the control in its markup. Re-applied after every render of the adapter and when the value changes;
 * an empty value removes the attribute.
 */
export function useDescribedByOn(rootRef: { value: any }, selector: string, value: () => string | undefined): void {
  const apply = (): void => {
    const root = rootRef.value && rootRef.value.$el ? rootRef.value.$el : rootRef.value;
    const target = root && typeof root.querySelector === 'function' ? root.querySelector(selector) : null;

    if (!target) {
      return;
    }

    const ids = value();

    if (ids) {
      target.setAttribute('aria-describedby', ids);
    } else {
      target.removeAttribute('aria-describedby');
    }
  };

  onMounted(apply);
  onUpdated(apply);
  watch(value, () => nextTick(apply));
}

export const baseAdapterEmits = ['update:modelValue', 'change', 'input', 'blur', 'focus'];

export function createValueHandlers(
  emit: (event: string, ...args: unknown[]) => void
): Record<string, (value: unknown) => void> {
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
