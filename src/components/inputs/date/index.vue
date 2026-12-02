<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent && type !== 'date-time'"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="modelValue"
    :type="type"
    :range="effectiveRange"
    :min="min"
    :max="max"
    :locale="locale"
    :clearable="clearable"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :placeholder="placeholder"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <!-- Native fallback:
       date-range → two <input type="date"> is impractical, use single date as best effort
       date-time  → <input type="datetime-local"> (built-in browser UI)
  -->
  <input
    v-else
    :id="inputId"
    :class="sc('efi-control')"
    :aria-describedby="ariaDescribedby"
    :type="nativeType"
    :value="nativeValue"
    :min="min"
    :max="max"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    @input="handleInputEvent"
    @change="handleChangeEvent"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { useShellClasses } from '../../../composables/useShellClasses';

/**
 * The server (MySQL DATETIME) sends `YYYY-MM-DD HH:mm[:ss]`, but the native
 * `datetime-local` input only accepts `YYYY-MM-DDTHH:mm` — anything else renders as an
 * empty field. Normalize both space forms; a value that already has the `T` passes through.
 * DATETIME(fsp) fractional seconds are trimmed: native datetime-local (without the
 * `step` attribute) keeps `HH:mm`, and `:ss.fff` would be rejected as an invalid value.
 */
function normalizeServerDateTime(value: string): string {
  return value.replace(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/, '$1T$2');
}

export default defineComponent({
  name: 'DateInput',

  props: {
    ...baseInputProps,
    type: {
      type: String,
      default: 'date',
      validator: (value: string) => {
        const validTypes = ['date', 'month', 'week', 'date-range', 'date-time'];

        return validTypes.includes(value);
      }
    },
    range: {
      type: Boolean,
      default: false
    },
    min: {
      type: String,
      default: undefined
    },
    max: {
      type: String,
      default: undefined
    },
    locale: {
      type: String,
      default: undefined
    },
    clearable: {
      type: Boolean,
      default: false
    }
  },

  // `input` is a legacy no-op: it is declared for public-contract compatibility
  // but this wrapper no longer emits it (see handleInput).
  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('date', this.adapter, null);
    },

    effectiveRange(): boolean {
      return this.range || this.type === 'date-range';
    },

    nativeType(): string {
      if (this.type === 'date-time') {
        return 'datetime-local';
      }

      if (this.type === 'date-range') {
        return 'date';
      }

      return this.type;
    },

    nativeValue(): string {
      if (this.type === 'date-range' && typeof this.modelValue === 'object' && this.modelValue) {
        return (this.modelValue as any).start || '';
      }

      if (typeof this.modelValue !== 'string') {
        return '';
      }

      return this.type === 'date-time' ? normalizeServerDateTime(this.modelValue) : this.modelValue;
    }
  },

  methods: {
    handleInput(value: any) {
      // Single event per change (dual-binding note: EditFormInputs binds both
      // `@input` and `@update:modelValue` to the same onInput handler).
      this.$emit('update:modelValue', value);
    },

    handleChange(value: any) {
      this.$emit('change', value);
    },

    handleInputEvent(event: Event) {
      const target = event.target as HTMLInputElement;

      this.handleInput(target.value);
    },

    handleChangeEvent(event: Event) {
      const target = event.target as HTMLInputElement;

      this.handleChange(target.value);
    }
  }
});
</script>
