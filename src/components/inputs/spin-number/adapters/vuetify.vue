<!-- Vuetify 2 adapter for Spin Number Input. Resolved via global string-tag (host registers
     Vuetify's components globally), so this file has no typed import/bundle dependency
     on the `vuetify` package — safe even when the optional peer isn't installed.
     Vue2 v-model convention: :value + @input (NOT :model-value/@update:model-value,
     which is Vuetify 3's Vue3-only convention — see adapters/vuetify3.vue). -->
<template>
  <v-text-field
    :id="id"
    :value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error-messages="errorMessage ? [errorMessage] : []"
    type="number"
    :min="min"
    :max="max"
    :step="step"
    @input="handleInput"
    @change="handleChange"
  >
    <template #append-outer>
      <div class="d-flex flex-column">
        <v-btn
          x-small
          icon
          :disabled="disabled || readonly || (max !== undefined && modelValue >= max)"
          @click="increment"
        >
          <v-icon small>mdi-chevron-up</v-icon>
        </v-btn>
        <v-btn
          x-small
          icon
          :disabled="disabled || readonly || (min !== undefined && modelValue <= min)"
          @click="decrement"
        >
          <v-icon small>mdi-chevron-down</v-icon>
        </v-btn>
      </div>
    </template>
  </v-text-field>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifySpinNumberInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Number,
      default: 0
    },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: 1 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const handleInput = (value: string | number): void => {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (!isNaN(numValue)) {
        emit('update:modelValue', numValue);
        emit('input', numValue);
      }
    };

    const handleChange = (value: string | number): void => {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (!isNaN(numValue)) {
        emit('change', numValue);
      }
    };

    const increment = (): void => {
      const newValue = (props.modelValue || 0) + (props.step || 1);

      if (props.max === undefined || newValue <= props.max) {
        emit('update:modelValue', newValue);
        emit('input', newValue);
        emit('change', newValue);
      }
    };

    const decrement = (): void => {
      const newValue = (props.modelValue || 0) - (props.step || 1);

      if (props.min === undefined || newValue >= props.min) {
        emit('update:modelValue', newValue);
        emit('input', newValue);
        emit('change', newValue);
      }
    };

    return {
      handleInput,
      handleChange,
      increment,
      decrement
    };
  }
});
</script>

<style scoped>
.d-flex {
  display: flex;
}
.flex-column {
  flex-direction: column;
}
</style>
