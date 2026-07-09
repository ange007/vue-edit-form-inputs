<!-- Vuetify 2 adapter for Range/Slider Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention for v-slider: :value + @input (continuous drag updates,
     matches the default value/input model — v-slider does NOT override it like
     v-radio-group does), plus @change (fired once when dragging/interaction finishes —
     NOT Vuetify 3's :model-value/@update:model-value convention, see adapters/vuetify3.vue). -->
<template>
  <div class="vuetify-range-wrapper">
    <v-slider
      :id="id"
      :value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :thumb-label="true"
      :error-messages="errorMessage ? [errorMessage] : []"
      :hide-details="!errorMessage"
      color="primary"
      @input="handleInput"
      @change="handleChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyRangeInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: Number, default: 50 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    return { handleInput, handleChange };
  }
});
</script>

<style scoped>
.vuetify-range-wrapper {
  padding: 0 12px;
}
</style>
