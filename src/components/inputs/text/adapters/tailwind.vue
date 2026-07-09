<!-- Tailwind adapter for Text Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install). -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <input
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :name="name"
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
      @input="onInputEvent($event)"
      @change="onChangeEvent($event)"
    />
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindTextInput',

  props: {
    ...baseAdapterProps,
    type: { type: String, default: 'text' }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    // Cast lives here (real TS, type-checked normally) rather than inline in the template —
    // Vue2's babel-based template compiler (@vitejs/plugin-vue2, used by Vue2.7 host apps)
    // can't parse TS `as` type-assertion syntax inside template expressions and fails the
    // whole build with "Unexpected token". Vue3's template compiler tolerates it, so this
    // only surfaces when a real Vue2 app consumes the component — not caught by this
    // package's own (Vue3-targeted) vitest render tests.
    const onInputEvent = (event: Event): void => handleInput((event.target as HTMLInputElement).value);
    const onChangeEvent = (event: Event): void => handleChange((event.target as HTMLInputElement).value);

    return { handleInput, handleChange, onInputEvent, onChangeEvent };
  }
});
</script>
