<template>
  <v-checkbox
    :id="id"
    :model-value="modelValue"
    :value="value"
    :label="label"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error="!!errorMessage"
    color="primary"
    density="compact"
    hide-details="auto"
    @update:model-value="handleInput"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VCheckbox exists at runtime.
import { VCheckbox } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3CheckboxInput',

  components: { VCheckbox },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: null, default: false },
    value: { type: null, default: true },
    label: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  methods: {
    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>
