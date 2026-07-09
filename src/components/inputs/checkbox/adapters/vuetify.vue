<!-- Vuetify 2 adapter for Checkbox Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package. Vuetify 2's v-checkbox uses the :input-value + @change
     v-model convention (NOT :model-value/@update:model-value, which is Vuetify 3's
     Vue3-only convention — see adapters/vuetify3.vue), and has no `density` prop
     (Vuetify 3-only) — use the boolean `dense` prop instead. -->
<template>
  <v-checkbox
    :id="id"
    :input-value="modelValue"
    :true-value="value"
    :false-value="uncheckedValue"
    :disabled="disabled"
    :required="required"
    :label="label"
    :error-messages="errorMessage ? [errorMessage] : []"
    :hide-details="!errorMessage"
    dense
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyCheckboxInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [Boolean, Array], default: false },
    value: { type: [String, Number, Boolean], default: true },
    uncheckedValue: { type: [String, Number, Boolean], default: false },
    label: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    // Vuetify 2's v-checkbox @change emits the true-value/false-value directly (not an
    // Event) — a single event does triple duty as model-update + input + change here.
    const handleChange = (value: unknown): void => {
      emit('update:modelValue', value);
      emit('input', value);
      emit('change', value);
    };

    return { handleChange };
  }
});
</script>
