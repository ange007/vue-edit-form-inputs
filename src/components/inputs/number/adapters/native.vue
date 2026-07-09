<!-- Native HTML adapter for Number Input -->
<template>
  <input
    :id="id"
    type="number"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :min="min"
    :max="max"
    :step="step"
    class="form-control-native"
    :class="{ 'is-invalid': errorMessage }"
    :aria-invalid="errorMessage ? 'true' : 'false'"
    :aria-required="required ? 'true' : undefined"
    :aria-describedby="errorMessage && id ? `${id}_error` : undefined"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
  name: 'NativeNumberInput',

  props: {
    id: String,
    modelValue: [Number, String],
    placeholder: String,
    disabled: Boolean,
    readonly: Boolean,
    required: Boolean,
    min: Number,
    max: Number,
    step: {
      type: Number,
      default: 1
    },
    precision: Number,
    errorMessage: String
  },

  emits: ['update:modelValue', 'change'],

  methods: {
    handleInput(event: Event) {
      const value = (event.target as HTMLInputElement).value;
      const numValue = value === '' ? null : Number(value);

      this.$emit('update:modelValue', numValue);
    },

    handleChange(event: Event) {
      const value = (event.target as HTMLInputElement).value;
      const numValue = value === '' ? null : Number(value);

      this.$emit('change', numValue);
    }
  }
});
</script>

<style src="../../../../styles/native-input.scss" lang="scss" scoped></style>
