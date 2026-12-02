<template>
  <v-text-field
    :id="id"
    :model-value="modelValue"
    type="number"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error="!!errorMessage"
    hide-details="auto"
    :min="min"
    :max="max"
    :step="step"
    @update:model-value="handleInput"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VTextField exists at runtime.
import { VTextField } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3NumberInput',

  components: { VTextField },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Number, default: 0 },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: undefined },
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
      this.$emit('change', value);
    }
  }
});
</script>
