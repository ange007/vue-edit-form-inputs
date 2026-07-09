<!-- Tailwind adapter for Number Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <input
      :id="id"
      type="number"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :min="min"
      :max="max"
      :step="step"
      :name="name"
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
      @input="onInput"
      @change="onChange"
    />
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindNumberInput',

  props: {
    ...baseAdapterProps,
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: [Number, String], default: 1 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    const parseNumber = (raw: string): number | null => (raw === '' ? null : Number(raw));

    const onInput = (event: Event): void => {
      const target = event.target as HTMLInputElement;

      handleInput(parseNumber(target.value));
    };

    const onChange = (event: Event): void => {
      const target = event.target as HTMLInputElement;

      handleChange(parseNumber(target.value));
    };

    return { onInput, onChange };
  }
});
</script>
