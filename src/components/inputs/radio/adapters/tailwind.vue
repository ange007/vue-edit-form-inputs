<!-- Tailwind adapter for Radio Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label v-if="label" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <div :class="stacked ? 'flex flex-col gap-2' : 'flex flex-row flex-wrap gap-4'">
      <label
        v-for="(option, index) in options"
        :key="index"
        class="inline-flex items-center gap-2 text-sm text-gray-700"
      >
        <input
          :id="id ? `${id}_${index}` : undefined"
          type="radio"
          :name="name || id"
          :value="option.value"
          :checked="modelValue === option.value"
          :disabled="disabled || option.disabled"
          :required="required"
          class="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
          @change="handleChange(option.value)"
        />
        {{ option.text }}
      </label>
    </div>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindRadioInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [String, Number, Boolean], default: null },
    options: {
      type: Array as PropType<Array<{ value: unknown; text: string; disabled?: boolean }>>,
      default: () => []
    },
    stacked: { type: Boolean, default: true }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleChange } = createValueHandlers(emit);

    return { handleChange };
  }
});
</script>
