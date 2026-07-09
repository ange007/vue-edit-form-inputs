<!-- Bootstrap-Vue adapter for Checkbox Input -->
<template>
  <b-form-checkbox
    :id="id"
    :checked="isChecked"
    :value="value"
    :unchecked-value="uncheckedValue"
    :disabled="disabled"
    :required="required"
    :name="name"
    :indeterminate="indeterminate"
    :inline="inline"
    :switch="isSwitch"
    :state="errorMessage ? false : null"
    @change="handleChange"
  >
    {{ label }}
  </b-form-checkbox>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'BootstrapCheckboxInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: [Boolean, Array],
      default: false
    },
    value: {
      type: [String, Number, Boolean],
      default: true
    },
    uncheckedValue: {
      type: [String, Number, Boolean],
      default: false
    },
    label: { type: String, default: '' },
    name: { type: String, default: '' },
    indeterminate: { type: Boolean, default: false },
    inline: { type: Boolean, default: false },
    isSwitch: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const isChecked = computed(() => {
      if (Array.isArray(props.modelValue)) {
        return props.modelValue.includes(props.value);
      }

      return props.modelValue === props.value || props.modelValue === true;
    });

    const handleChange = (value: unknown): void => {
      emit('update:modelValue', value);
      emit('input', value);
      emit('change', value);
    };

    return { isChecked, handleChange };
  }
});
</script>
