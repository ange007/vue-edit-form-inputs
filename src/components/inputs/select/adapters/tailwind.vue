<!-- Tailwind adapter for Select Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <select
      :id="id"
      :value="modelValue"
      :multiple="multiple"
      :disabled="disabled"
      :required="required"
      :name="name"
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
      @change="handleSelectChange"
    >
      <option
        v-for="(option, index) in options"
        :key="index"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.text }}
      </option>
    </select>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindSelectInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [String, Number, Array, Object, null], default: null },
    options: { type: Array as PropType<Array<{ value: unknown; text: string; disabled?: boolean }>>, default: () => [] },
    multiple: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    const handleSelectChange = (event: Event): void => {
      const select = event.target as HTMLSelectElement;

      if (props.multiple) {
        const values = Array.from(select.selectedOptions).map(opt => opt.value);

        handleInput(values);
        handleChange(values);
      } else {
        handleInput(select.value);
        handleChange(select.value);
      }
    };

    return { handleInput, handleChange, handleSelectChange };
  }
});
</script>
