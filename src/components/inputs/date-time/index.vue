<template>
  <input
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    type="datetime-local"
    :value="safeValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :min="min"
    :max="max"
    :class="[sc('efi-control'), { 'is-invalid': errorMessage }]"
    @input="onInput"
    @change="onChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useShellClasses } from '../../../composables/useShellClasses';

export default defineComponent({
  name: 'DateTimeInput',

  props: {
    ...baseInputProps,
    // The schema type (`date-time`, `datetime`) is not an HTML type: declared so it is not
    // passed on to the native input, which is always `datetime-local`.
    type: { type: String, default: 'date-time' },
    min: { type: String, default: undefined },
    max: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'change', 'input'],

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
