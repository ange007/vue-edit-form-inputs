<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :precision="precision"
    :error-message="errorMessage"
    :error-id="errorId"
    :locale="locale"
    :currency-prefix="currencyPrefix"
    :currency-suffix="currencySuffix"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <input
    v-else
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    type="number"
    :value="rawValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :min="min"
    :max="max"
    :step="step"
    @input="handleNativeInput"
    @change="handleNativeChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import NativeAdapter from './adapters/native.vue';

import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';

export default defineComponent({
  name: 'NumberInput',

  props: {
    // id of the field's rendered error text; an adapter that wires aria-describedby takes it
    errorId: { type: String, default: '' },
    ...baseInputProps,
    min: {
      type: Number,
      default: undefined
    },
    max: {
      type: Number,
      default: undefined
    },
    step: {
      type: [Number, String],
      default: 1
    },
    precision: {
      type: Number,
      default: undefined
    },
    adapter: {
      type: String,
      default: 'native'
    },
    locale: {
      type: String,
      default: 'en-US'
    },
    currencyPrefix: {
      type: String,
      default: ''
    },
    currencySuffix: {
      type: String,
      default: ''
    }
  },

  // `input` is declared for compat only; this wrapper emits no `input` event
  // (see handleInput).
  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent() {
      return resolveAdapterComponent('number', this.adapter, NativeAdapter);
    },
    // the fallback input is type=number: it takes a dot-decimal string, never the locale display string
    rawValue() {
      const value = this.modelValue;

      return value === null || value === undefined || value === '' || isNaN(Number(value)) ? '' : String(Number(value));
    },
    formattedValue() {
      const value = this.modelValue;

      if (value === null || value === undefined || isNaN(Number(value))) {
        return '';
      }

      const numberValue = Number(value);
      const numberFormat = new Intl.NumberFormat(this.locale);

      return numberFormat.format(numberValue);
    },
    displayedValue() {
      if (this.currencyPrefix || this.currencySuffix) {
        return `${this.currencyPrefix}${this.formattedValue}${this.currencySuffix}`;
      }

      return this.formattedValue;
    }
  },

  methods: {
    handleInput(value: number | string | null) {
      // Single event per keystroke; `change` is separate. Do not re-add an
      // `input` bridge: EditFormInputs binds both `@input` and
      // `@update:modelValue` to the same onInput handler, so a second event
      // writes and re-validates the form store twice.
      this.$emit('update:modelValue', value);
    },

    handleChange(value: number | string | null) {
      this.$emit('change', value);
    },

    handleNativeInput(event: Event) {
      const target = event.target as HTMLInputElement;
      const value = target.value === '' ? null : Number(target.value);

      this.handleInput(value);
    },

    handleNativeChange(event: Event) {
      const target = event.target as HTMLInputElement;
      const value = target.value === '' ? null : Number(target.value);

      this.handleChange(value);
    }
  }
});
</script>
