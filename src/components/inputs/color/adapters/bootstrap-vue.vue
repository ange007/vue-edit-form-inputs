<!-- Bootstrap-Vue adapter for Color Input -->
<template>
  <b-form-input
    :id="id"
    type="color"
    :value="modelValue"
    :disabled="disabled"
    :required="required"
    :state="errorMessage ? false : null"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits, useInputClasses, createAdapterHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'BootstrapColorInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: String, default: '#000000' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const inputClasses = useInputClasses(
      ['form-control', 'form-control-color'],
      computed(() => props.errorMessage)
    );

    const { handleInput, handleChange } = createAdapterHandlers(emit);

    return { inputClasses, handleInput, handleChange };
  }
});
</script>
