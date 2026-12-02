<template>
  <v-slider
    :id="id"
    :model-value="modelValue"
    :label="label"
    :disabled="disabled"
    :readonly="readonly"
    :min="min"
    :max="max"
    :step="step"
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleInput"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VSlider exists at runtime.
import { VSlider } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3RangeInput',

  components: { VSlider },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Number, default: 0 },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    errorMessage: { type: String, default: undefined }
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
