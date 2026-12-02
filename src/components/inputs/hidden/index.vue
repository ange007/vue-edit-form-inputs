<template>
  <input
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :name="name"
    type="hidden"
    :value="modelValue"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    v-bind="$attrs"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

export default defineComponent({
  name: 'HiddenInput',

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  methods: {
    handleInput(value: unknown): void {
      if (value && typeof value === 'object' && 'target' in value && value.target) {
        value = (value.target as HTMLInputElement).value;
      }

      this.$emit('update:modelValue', value);
    },

    handleChange(value: unknown): void {
      if (value && typeof value === 'object' && 'target' in value && value.target) {
        value = (value.target as HTMLInputElement).value;
      }

      this.$emit('change', value);
    }
  }
});
</script>
