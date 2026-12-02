<template>
  <b-form-textarea
    :id="id"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :rows="rows"
    :max-rows="maxRows"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
    @blur="handleBlur"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormTextarea exists at runtime.
import { BFormTextarea } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'BootstrapVue3TextareaInput',

  components: { BFormTextarea },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: String, default: '' },
    label: { type: String, default: '' },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    rows: { type: Number, default: 3 },
    maxRows: { type: Number, default: undefined },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change', 'blur'],

  methods: {
    handleInput(value: string): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: string): void {
      this.$emit('change', value);
    },

    handleBlur(event: Event): void {
      this.$emit('blur', event);
    }
  }
});
</script>
