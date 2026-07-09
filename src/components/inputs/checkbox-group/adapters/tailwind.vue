<!-- Tailwind adapter for Checkbox Group Input. Plain HTML + Tailwind utility classes — no
     framework package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <div class="flex flex-col gap-2">
      <label
        v-for="(option, index) in normalizedOptions"
        :key="index"
        class="inline-flex items-center gap-2"
        :class="{ 'opacity-50 cursor-not-allowed': disabled || option.disabled }"
      >
        <input
          type="checkbox"
          :name="name"
          :value="option.value"
          :checked="isSelected(option.value)"
          :disabled="disabled || option.disabled"
          class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          @change="onCheckboxChangeEvent(option.value, $event)"
        />
        <span class="text-sm text-gray-700">{{ option.text }}</span>
      </label>
    </div>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindCheckboxGroupInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Array,
      default: () => []
    },
    options: {
      type: Array,
      required: true,
      default: () => []
    }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const normalizedOptions = computed(() => {
      return props.options.map((option: any) => {
        if (typeof option === 'string' || typeof option === 'number') {
          return { text: String(option), value: option };
        }

        return {
          text: option.text || option.label || String(option.value),
          value: option.value,
          disabled: option.disabled || false
        };
      });
    });

    const isSelected = (value: any): boolean => {
      return Array.isArray(props.modelValue) && props.modelValue.includes(value);
    };

    const handleCheckboxChange = (value: any, checked: boolean): void => {
      const currentValue = Array.isArray(props.modelValue) ? [...props.modelValue] : [];

      if (checked) {
        if (!currentValue.includes(value)) {
          currentValue.push(value);
        }
      } else {
        const index = currentValue.indexOf(value);

        if (index > -1) {
          currentValue.splice(index, 1);
        }
      }

      emit('update:modelValue', currentValue);
      emit('input', currentValue);
      emit('change', currentValue);
    };

    // Cast lives here (real TS) rather than inline in the template — Vue2's babel-based
    // template compiler can't parse `as` type-assertion syntax in template expressions.
    const onCheckboxChangeEvent = (value: any, event: Event): void =>
      handleCheckboxChange(value, (event.target as HTMLInputElement).checked);

    return {
      normalizedOptions,
      isSelected,
      handleCheckboxChange,
      onCheckboxChangeEvent
    };
  }
});
</script>
