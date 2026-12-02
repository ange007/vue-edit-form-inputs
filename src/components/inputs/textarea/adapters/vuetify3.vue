<template>
  <v-textarea
    :id="id"
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :rows="rows"
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VTextarea exists at runtime.
import { VTextarea } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3TextareaInput',

  components: { VTextarea },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: String, default: '' },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    rows: { type: Number, default: 3 },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  methods: {
    handleInput(value: string): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: string): void {
      this.$emit('change', value);
    }
  }
});
</script>
