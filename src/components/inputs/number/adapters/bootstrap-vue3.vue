<template>
  <b-form-input
    :id="id"
    type="number"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :min="min"
    :max="max"
    :step="step"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormInput exists at runtime.
import { BFormInput } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'BootstrapVue3NumberInput',

  components: { BFormInput },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Number, default: 0 },
    label: { type: String, default: '' },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: undefined },
    errorMessage: { type: String, default: undefined },
    precision: { type: Number, default: undefined },
    locale: { type: String, default: 'en-US' },
    currencyPrefix: { type: String, default: '' },
    currencySuffix: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'input', 'change'],

  methods: {
    handleInput(value: number): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: number): void {
      this.$emit('change', value);
    }
  }
});
</script>
