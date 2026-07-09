<!-- Vuetify 2 adapter for Select Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention: :value + @input (v-select does NOT override the default
     value/input model, unlike v-radio-group — v2 docs list both `input` and `change`
     events). Uses v2's `item-text`/`item-value` prop names (NOT v3's `item-title`,
     see adapters/vuetify3.vue) and v2-only `outlined`/`dense` (drop v3-only `density`). -->
<template>
  <v-select
    :id="id"
    :value="modelValue"
    :items="options"
    item-text="text"
    item-value="value"
    :disabled="disabled"
    :required="required"
    :placeholder="placeholder"
    :multiple="multiple"
    :clearable="clearable"
    :error-messages="errorMessage ? [errorMessage] : []"
    :hide-details="!errorMessage"
    outlined
    dense
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifySelectInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [String, Number, Array, Object, null], default: null },
    options: { type: Array as PropType<Array<{ value: unknown; text: string }>>, default: () => [] },
    multiple: { type: Boolean, default: false },
    clearable: { type: Boolean, default: true }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    return { handleInput, handleChange };
  }
});
</script>
