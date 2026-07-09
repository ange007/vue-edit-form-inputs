<!-- Tailwind adapter for Range/Slider Input. Plain HTML + Tailwind utility classes — no
     framework package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label v-if="label" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <div class="flex items-center gap-3">
      <small class="text-xs text-gray-500">{{ min }}</small>
      <input
        :id="id"
        type="range"
        :value="modelValue"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        :required="required"
        :name="name"
        class="flex-1 h-2 rounded-lg appearance-none cursor-pointer bg-gray-200 accent-blue-600"
        @input="onInputEvent($event)"
        @change="onChangeEvent($event)"
      />
      <small class="text-xs text-gray-500">{{ max }}</small>
      <strong class="text-sm text-gray-700 w-10 text-right">{{ modelValue }}</strong>
    </div>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindRangeInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: Number, default: 50 },
    min: { type: Number, default: 0 },
    max: { type: Number, default: 100 },
    step: { type: Number, default: 1 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    // Cast lives here (real TS) rather than inline in the template — Vue2's babel-based
    // template compiler can't parse `as` type-assertion syntax in template expressions.
    const onInputEvent = (event: Event): void => handleInput((event.target as HTMLInputElement).value);
    const onChangeEvent = (event: Event): void => handleChange((event.target as HTMLInputElement).value);

    return { handleInput, handleChange, onInputEvent, onChangeEvent };
  }
});
</script>
