<!-- Vuetify 2 adapter for Switch Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention: :input-value + @change (NOT :model-value/@update:model-value,
     which is Vuetify 3's Vue3-only convention — see adapters/vuetify3.vue). Vuetify 2 has
     no `density` prop (that's v3-only) — dense sizing there is inherent to v-switch. -->
<template>
  <v-switch
    :id="id"
    :input-value="modelValue"
    :disabled="disabled"
    :required="required"
    :label="label"
    :error-messages="errorMessage ? [errorMessage] : []"
    :hide-details="!errorMessage"
    color="primary"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifySwitchInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: Boolean, default: false },
    label: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange: emitChange } = createValueHandlers(emit);

    const handleChange = (value: boolean): void => {
      handleInput(value);
      emitChange(value);
    };

    return { handleChange };
  }
});
</script>
