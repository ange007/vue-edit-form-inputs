<template>
  <input
    :id="inputId"
    type="datetime-local"
    :value="safeValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :min="min"
    :max="max"
    class="form-control-native"
    :class="{ 'is-invalid': errorMessage }"
    @input="onInput"
    @change="onChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

export default defineComponent({
  name: 'DateTimeInput',

  props: {
    ...baseInputProps,
    min: { type: String, default: undefined },
    max: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'change', 'input'],

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    safeValue(): string {
      if (this.modelValue === null || this.modelValue === undefined) {
return '';
}

      return String(this.modelValue);
    }
  },

  methods: {
    onInput(event: Event) {
      const value = (event.target as HTMLInputElement).value;

      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },
    onChange(event: Event) {
      const value = (event.target as HTMLInputElement).value;

      this.$emit('change', value);
    }
  }
});
</script>
