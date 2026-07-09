<!-- Tailwind adapter for Spin Number Input. Plain HTML + Tailwind utility classes — no
     framework package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <div class="inline-flex items-stretch rounded-md border border-gray-300 shadow-sm" :class="{ 'border-red-500': errorMessage }">
      <button
        type="button"
        class="px-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="disabled || readonly || (min !== undefined && numericValue <= min)"
        @click="decrement"
      >
        &minus;
      </button>
      <input
        :id="id"
        type="number"
        :value="modelValue"
        :min="min"
        :max="max"
        :step="step"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        class="w-20 border-x border-gray-300 text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        @input="onInputEvent($event)"
        @change="onChangeEvent($event)"
      />
      <button
        type="button"
        class="px-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="disabled || readonly || (max !== undefined && numericValue >= max)"
        @click="increment"
      >
        &plus;
      </button>
    </div>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindSpinNumberInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Number,
      default: 0
    },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: 1 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const numericValue = computed(() => Number(props.modelValue) || 0);

    const handleInput = (value: string | number): void => {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (!isNaN(numValue)) {
        emit('update:modelValue', numValue);
        emit('input', numValue);
      }
    };

    const handleChange = (value: string | number): void => {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (!isNaN(numValue)) {
        emit('change', numValue);
      }
    };

    const increment = (): void => {
      const newValue = numericValue.value + (props.step || 1);

      if (props.max === undefined || newValue <= props.max) {
        emit('update:modelValue', newValue);
        emit('input', newValue);
        emit('change', newValue);
      }
    };

    const decrement = (): void => {
      const newValue = numericValue.value - (props.step || 1);

      if (props.min === undefined || newValue >= props.min) {
        emit('update:modelValue', newValue);
        emit('input', newValue);
        emit('change', newValue);
      }
    };

    // Cast lives here (real TS) rather than inline in the template — Vue2's babel-based
    // template compiler can't parse `as` type-assertion syntax in template expressions.
    const onInputEvent = (event: Event): void => handleInput((event.target as HTMLInputElement).value);
    const onChangeEvent = (event: Event): void => handleChange((event.target as HTMLInputElement).value);

    return {
      numericValue,
      handleInput,
      handleChange,
      onInputEvent,
      onChangeEvent,
      increment,
      decrement
    };
  }
});
</script>
