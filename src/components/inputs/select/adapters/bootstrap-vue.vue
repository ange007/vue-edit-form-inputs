<!-- Bootstrap-Vue adapter for Select Input -->
<!-- Uses b-form-select component -->
<template>
  <b-form-select
    :id="id"
    :value="selectValue"
    :options="formattedOptions"
    :multiple="multiple"
    :disabled="disabled"
    :required="required"
    :name="name"
    :size="size"
    :state="errorMessage ? false : null"
    @change="handleChange"
  />
</template>

<script lang="ts">
// @ts-nocheck — bare global tags (<b-form-select> etc.) resolve correctly at runtime against
// whatever bootstrap-vue major version the HOST registers, but vue-tsc's GlobalComponents
// ambient-augmentation is program-wide: once bootstrap-vue-next's types are loaded anywhere
// (via the sibling bootstrap-vue3.vue adapter), it retypes these bare tags against its OWN
// (incompatible) v3 prop shapes, even though this file targets bootstrap-vue v2. Not a real
// bug — the markup below is correct bootstrap-vue v2 usage.
import { defineComponent, computed, type PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, useInputClasses } from '../../../../composables/adapterHelpers';

export interface SelectOption {
  value: string | number | boolean | null;
  text?: string;
  label?: string;
  disabled?: boolean;
}

export default defineComponent({
  name: 'BootstrapSelectInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: [String, Number, Array, Object] as PropType<string | number | string[] | number[] | null>,
      default: null
    },
    options: {
      type: Array as PropType<SelectOption[]>,
      default: () => []
    },
    multiple: { type: Boolean, default: false },
    name: { type: String, default: '' },
    size: { type: Number, default: undefined }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const selectValue = computed(() => {
      if (props.multiple) {
        if (Array.isArray(props.modelValue)) {
return props.modelValue;
}

        // Always return array for multiple select
        if (props.modelValue === null || props.modelValue === undefined || props.modelValue === '') {
return [];
}

        return [props.modelValue];
      }

      return props.modelValue ?? '';
    });

    const formattedOptions = computed(() => {
      return props.options.map(option => {
        if (typeof option === 'string') {
          return { value: option, text: option };
        }

        return {
          value: option.value,
          text: option.label || option.text || String(option.value),
          disabled: option.disabled
        };
      });
    });

    const handleChange = (value: string | number | string[] | number[] | null) => {
      emit('update:modelValue', value);
      emit('change', value);
    };

    return {
      selectValue,
      formattedOptions,
      handleChange
    };
  }
});
</script>
