<!-- Bootstrap-Vue 2 adapter for Checkbox Group Input -->
<template>
  <b-form-checkbox-group
    :id="id"
    :value="modelValue"
    :options="options"
    :disabled="disabled"
    :required="required"
    :name="name"
    :stacked="stacked"
    :state="errorMessage ? false : null"
    @input="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

// bootstrap-vue v2's <b-form-checkbox-group> types its `value`/`options` props as
// readonly (string | number | boolean | object)[] — plain `Array` (=> unknown[]) doesn't
// satisfy that, so both props are typed explicitly here to match bootstrap-vue v2's real API.
type CheckboxGroupValue = string | number | boolean | Record<string, unknown>;

export default defineComponent({
  name: 'BootstrapCheckboxGroupInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Array as PropType<CheckboxGroupValue[]>,
      default: () => []
    },
    options: {
      type: Array as PropType<CheckboxGroupValue[]>,
      required: true,
      default: () => []
    },
    name: { type: String, default: '' },
    stacked: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const handleInput = (value: unknown[]): void => {
      emit('update:modelValue', value);
      emit('input', value);
    };

    const handleChange = (value: unknown[]): void => {
      emit('change', value);
    };

    return { handleInput, handleChange };
  }
});
</script>
