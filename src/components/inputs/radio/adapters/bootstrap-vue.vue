<!-- Bootstrap-Vue adapter for Radio Input -->
<template>
  <b-form-radio-group
    :id="id"
    :value="modelValue"
    :options="options"
    :name="name || id"
    :disabled="disabled"
    :required="required"
    :stacked="stacked"
    :state="errorMessage ? false : null"
    @input="handleRadioChange"
    @change="handleRadioChange"
  />
</template>

<script lang="ts">
// @ts-nocheck — bare global tags (<b-form-radio-group> etc.) resolve correctly at runtime
// against whatever bootstrap-vue major version the HOST registers, but vue-tsc's
// GlobalComponents ambient-augmentation is program-wide: once bootstrap-vue-next's types are
// loaded anywhere (via the sibling bootstrap-vue3.vue adapter), it retypes these bare tags
// against its OWN (incompatible) v3 prop shapes, even though this file targets bootstrap-vue
// v2. Not a real bug — the markup below is correct bootstrap-vue v2 usage.
import { defineComponent, computed, PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, useInputClasses, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'BootstrapRadioInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [String, Number, Boolean], default: null },
    options: {
      type: Array as PropType<Array<{ value: unknown; text: string; disabled?: boolean }>>,
      default: () => []
    },
    name: { type: String, default: '' },
    stacked: { type: Boolean, default: true }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const handleRadioChange = (value: unknown): void => {
      emit('update:modelValue', value);
      emit('input', value);
      emit('change', value);
    };

    return { handleRadioChange };
  }
});
</script>
