<!-- Bootstrap-Vue adapter for Switch Input -->
<!-- Uses b-form-checkbox with switch prop -->
<template>
  <b-form-checkbox
    :id="id"
    :checked="modelValue"
    :switch="true"
    :disabled="disabled"
    :required="required"
    :state="errorMessage ? false : null"
    @change="handleInput"
  >
    {{ label }}
  </b-form-checkbox>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits, useInputClasses, createAdapterHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'BootstrapSwitchInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: Boolean, default: false },
    label: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const inputClasses = useInputClasses(
      'form-check-input',
      computed(() => props.errorMessage)
    );

    const { handleInput, handleChange } = createAdapterHandlers(emit);

    return { inputClasses, handleInput, handleChange };
  }
});
</script>
