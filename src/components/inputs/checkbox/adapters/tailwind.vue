<!-- Tailwind adapter for Checkbox Input. Plain HTML + Tailwind utility classes — no
     framework package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label class="inline-flex items-center gap-2" :class="{ 'opacity-50 cursor-not-allowed': disabled }">
      <input
        :id="id"
        type="checkbox"
        :name="name"
        :disabled="disabled"
        :required="required"
        :checked="isChecked"
        class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        :class="errorMessage ? 'border-red-500' : ''"
        @change="handleChangeEvent"
      />
      <span v-if="label" class="text-sm text-gray-700">{{ label }}</span>
    </label>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindCheckboxInput',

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
    label: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const isChecked = computed(() => {
      if (Array.isArray(props.modelValue)) {
        return props.modelValue.includes(props.value);
      }

      return props.modelValue === props.value || props.modelValue === true;
    });

    const handleChangeEvent = (event: Event): void => {
      const checked = (event.target as HTMLInputElement).checked;
      const value = checked ? props.value : props.uncheckedValue;

      emit('update:modelValue', value);
      emit('input', value);
      emit('change', value);
    };

    return { isChecked, handleChangeEvent };
  }
});
</script>
