<!-- Tailwind adapter for Switch Input. Plain HTML + Tailwind utility classes — no
     framework package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label class="inline-flex items-center gap-2 cursor-pointer" :class="{ 'opacity-50 cursor-not-allowed': disabled }">
      <span class="relative inline-block h-6 w-11 shrink-0">
        <input
          :id="id"
          type="checkbox"
          class="peer sr-only"
          :checked="modelValue"
          :disabled="disabled"
          :required="required"
          :name="name"
          @change="onChangeEvent($event)"
        />
        <span
          class="absolute inset-0 rounded-full bg-gray-300 transition-colors peer-checked:bg-blue-600"
          :class="{ 'bg-blue-600': modelValue }"
        ></span>
        <span
          class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform"
          :class="{ 'translate-x-5': modelValue }"
        ></span>
      </span>
      <span v-if="label" class="text-sm text-gray-700">{{ label }}</span>
    </label>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindSwitchInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: Boolean, default: false },
    label: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange: emitChange } = createValueHandlers(emit);

    const handleChange = (value: boolean): void => {
      handleInput(value);
      emitChange(value);
    };

    // Cast lives here (real TS) rather than inline in the template — Vue2's babel-based
    // template compiler can't parse `as` type-assertion syntax in template expressions.
    const onChangeEvent = (event: Event): void => handleChange((event.target as HTMLInputElement).checked);

    return { handleChange, onChangeEvent };
  }
});
</script>
