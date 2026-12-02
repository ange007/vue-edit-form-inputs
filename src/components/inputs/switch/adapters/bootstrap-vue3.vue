<template>
  <b-form-checkbox
    :id="id"
    :model-value="modelValue"
    :value="value"
    :unchecked-value="uncheckedValue"
    :disabled="disabled"
    :required="required"
    :name="name"
    switch
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  >
    {{ label }}
  </b-form-checkbox>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormCheckbox exists at runtime.
import { BFormCheckbox } from 'bootstrap-vue-next';

export default defineComponent({
  name: 'BootstrapVue3SwitchInput',

  components: { BFormCheckbox },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: null, default: false },
    value: { type: null, default: true },
    uncheckedValue: { type: null, default: false },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    label: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  methods: {
    handleInput(value: any): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>
