<!-- Vuetify 2 adapter for Radio Input. Resolved via global string-tags (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention for v-radio-group: :value + @change (v-radio-group extends
     Vuetify 2's item-group mixin, which overrides the model event to 'change' instead of
     the default 'input' — see v2 docs: v-radio-group only documents a `change` event).
     Uses `row` (v2 prop name) instead of v3's `inline`. -->
<template>
  <v-radio-group
    :id="id"
    :value="modelValue"
    :disabled="disabled"
    :required="required"
    :error-messages="errorMessage ? [errorMessage] : []"
    :hide-details="!errorMessage"
    :row="!stacked"
    @change="handleChange"
  >
    <v-radio
      v-for="(option, index) in options"
      :key="index"
      :label="option.text"
      :value="option.value"
      :disabled="option.disabled"
    />
  </v-radio-group>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyRadioInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [String, Number, Boolean], default: null },
    options: {
      type: Array as PropType<Array<{ value: unknown; text: string; disabled?: boolean }>>,
      default: () => []
    },
    stacked: { type: Boolean, default: true }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleChange } = createValueHandlers(emit);

    return { handleChange };
  }
});
</script>
