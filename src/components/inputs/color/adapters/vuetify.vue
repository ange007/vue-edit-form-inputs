<!-- Vuetify 2 adapter for Color Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package. Vue2 v-model convention: :value + @input (NOT
     :model-value/@update:model-value, which is Vuetify 3's Vue3-only convention — see
     adapters/vuetify3.vue). Also drops the Vuetify-3-only `density` prop in favor of
     v2's `outlined`/`dense`, and uses v2's `#append` slot (renamed to `#append-inner`
     in Vuetify 3) for the color swatch. -->
<template>
  <v-text-field
    :id="id"
    :value="modelValue"
    type="color"
    :disabled="disabled"
    :required="required"
    :error-messages="errorMessage ? [errorMessage] : []"
    :hide-details="!errorMessage"
    outlined
    dense
    @input="handleInput"
    @change="handleChange"
  >
    <template #append>
      <div
        :style="{
          width: '24px',
          height: '24px',
          backgroundColor: modelValue,
          border: '1px solid #ccc',
          borderRadius: '4px'
        }"
      ></div>
    </template>
  </v-text-field>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyColorInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: String, default: '#000000' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    return { handleInput, handleChange };
  }
});
</script>
