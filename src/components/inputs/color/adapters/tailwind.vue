<!-- Tailwind adapter for Color Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <div class="flex items-center gap-2">
      <input
        :id="id"
        type="color"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        :name="name"
        class="h-9 w-14 rounded border p-1 cursor-pointer disabled:cursor-not-allowed"
        :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
        @input="onInputEvent($event)"
        @change="onChangeEvent($event)"
      />
      <span class="text-sm text-gray-600">{{ modelValue }}</span>
    </div>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindColorInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: String, default: '#000000' }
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
