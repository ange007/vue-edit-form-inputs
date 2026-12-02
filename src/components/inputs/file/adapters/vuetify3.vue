<template>
  <v-file-input
    :id="id"
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :accept="accept"
    :multiple="multiple"
    :chips="chips"
    :show-size="showSize"
    :counter="counter"
    :prepend-icon="prependIcon"
    :clearable="clearable"
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleInput"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VFileInput exists at runtime.
import { VFileInput } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3FileInput',

  components: { VFileInput },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: [Object, Array] as PropType<File | File[] | null>, default: null },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    accept: { type: String, default: undefined },
    multiple: { type: Boolean, default: false },
    chips: { type: Boolean, default: false },
    showSize: { type: Boolean, default: false },
    counter: { type: Boolean, default: false },
    prependIcon: { type: String, default: 'mdi-paperclip' },
    clearable: { type: Boolean, default: true },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  methods: {
    handleInput(value: File | File[] | null): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>
