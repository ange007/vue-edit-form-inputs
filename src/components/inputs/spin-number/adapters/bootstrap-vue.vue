<!-- Bootstrap-Vue 2 adapter for Spin Number Input -->
<template>
  <b-form-spinbutton
    :id="id"
    :value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :placeholder="placeholder"
    :state="errorMessage ? false : null"
    :wrap="wrap"
    :vertical="vertical"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'BootstrapSpinNumberInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Number,
      default: 0
    },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 },
    wrap: { type: Boolean, default: false },
    vertical: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const handleInput = (value: number): void => {
      emit('update:modelValue', value);
      emit('input', value);
    };

    const handleChange = (value: number): void => {
      emit('change', value);
    };

    return { handleInput, handleChange };
  }
});
</script>
