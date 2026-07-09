<!-- Bootstrap-Vue adapter for Range Input -->
<!-- Uses b-form-input with type="range" -->
<template>
  <div class="range-input-wrapper">
    <div class="d-flex justify-content-between align-items-center mb-2">
      <small class="text-muted">{{ min }}</small>
      <strong class="mx-3">{{ modelValue }}</strong>
      <small class="text-muted">{{ max }}</small>
    </div>
    <b-form-input
      :id="id"
      type="range"
      :value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :required="required"
      :state="errorMessage ? false : null"
      @input="handleInput"
      @change="handleChange"
    />
  </div>
</template>

<script lang="ts">
// @ts-nocheck — bare global tags (<b-form-input> etc.) resolve correctly at runtime against
// whatever bootstrap-vue major version the HOST registers, but vue-tsc's GlobalComponents
// ambient-augmentation is program-wide: once bootstrap-vue-next's types are loaded anywhere
// (via the sibling bootstrap-vue3.vue adapter), it retypes these bare tags against its OWN
// (incompatible) v3 prop shapes, even though this file targets bootstrap-vue v2. Not a real
// bug — the markup below is correct bootstrap-vue v2 usage.
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits, useInputClasses, createAdapterHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'BootstrapRangeInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: Number, default: 50 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const inputClasses = useInputClasses(
      'form-range',
      computed(() => props.errorMessage)
    );

    const { handleInput, handleChange } = createAdapterHandlers(emit);

    return { inputClasses, handleInput, handleChange };
  }
});
</script>

<style scoped>
.range-input-wrapper {
  width: 100%;
}
</style>
