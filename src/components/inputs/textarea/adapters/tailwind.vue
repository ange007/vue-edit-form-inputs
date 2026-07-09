<!-- Tailwind adapter for Textarea Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <textarea
      :id="id"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :name="name"
      :rows="rows"
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
      @input="onInputEvent($event)"
      @change="onChangeEvent($event)"
    ></textarea>
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindTextareaInput',

  props: {
    ...baseAdapterProps,
    rows: { type: Number, default: 3 }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    // Cast lives here (real TS) rather than inline in the template — Vue2's babel-based
    // template compiler can't parse `as` type-assertion syntax in template expressions.
    const onInputEvent = (event: Event): void => handleInput((event.target as HTMLTextAreaElement).value);
    const onChangeEvent = (event: Event): void => handleChange((event.target as HTMLTextAreaElement).value);

    return { handleInput, handleChange, onInputEvent, onChangeEvent };
  }
});
</script>
