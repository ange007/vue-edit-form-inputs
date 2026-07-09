<!-- Vuetify 2 adapter for Textarea Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention: :value + @input (NOT :model-value/@update:model-value,
     which is Vuetify 3's Vue3-only convention — see adapters/vuetify3.vue). -->
<template>
  <v-textarea
    :id="id"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :rows="rows"
    :error-messages="errorMessage ? [errorMessage] : []"
    :hide-details="!errorMessage"
    outlined
    dense
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyTextareaInput',

  props: {
    ...baseAdapterProps,
    rows: { type: Number, default: 3 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    return { handleInput, handleChange };
  }
});
</script>
