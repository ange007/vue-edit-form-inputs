<!-- Vuetify 2 adapter for File Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-file-input v-model convention: :value + @change (file inputs commit discretely
     on selection, unlike v-text-field's :value + @input — see adapters/vuetify3.vue for the
     Vue3-only :model-value/@update:model-value convention). -->
<template>
  <v-file-input
    :id="id"
    :value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error-messages="errorMessage ? [errorMessage] : []"
    :accept="accept"
    :multiple="multiple"
    :chips="chips"
    :show-size="showSize"
    :counter="counter"
    :prepend-icon="prependIcon"
    :clearable="clearable"
    @change="handleChange"
    @blur="handleBlur"
  >
    <template v-if="$slots.selection" #selection="{ index, text }">
      <slot name="selection" :index="index" :text="text"></slot>
    </template>
  </v-file-input>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyFileInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      // `File` is a browser global, absent under SSR (and on Node < 18) — referencing it
      // bare at prop-definition time throws `ReferenceError: File is not defined` the
      // moment this SFC's module is evaluated, before any component even renders.
      type: [typeof File !== 'undefined' ? File : Object, Array],
      default: null
    },
    accept: { type: String, default: undefined },
    multiple: { type: Boolean, default: false },
    chips: { type: Boolean, default: false },
    showSize: { type: Boolean, default: false },
    counter: { type: Boolean, default: false },
    prependIcon: { type: String, default: 'mdi-paperclip' },
    clearable: { type: Boolean, default: true }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const handleChange = (files: File | File[] | null): void => {
      emit('update:modelValue', files);
      emit('input', files);
      emit('change', files);
    };

    const handleBlur = (event: Event): void => {
      emit('blur', event);
    };

    return {
      handleChange,
      handleBlur
    };
  }
});
</script>
