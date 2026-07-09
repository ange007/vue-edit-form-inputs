<!-- Tailwind adapter for File Input. Plain HTML + Tailwind utility classes — no framework
     package dependency (works with any Tailwind setup, nothing to install).
     Native <input type="file"> is uncontrolled (browsers refuse to set .value), so this
     adapter never binds :value — it only reads event.target.files on change. -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-gray-700 mb-1">{{ label }}</label>
    <input
      :id="id"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      :required="required"
      :name="name"
      class="block w-full text-sm text-gray-900 border rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-3 file:border-0 file:bg-gray-100 file:text-sm file:font-medium"
      :class="errorMessage ? 'border-red-500' : 'border-gray-300'"
      @change="onChange"
    />
    <p v-if="errorMessage" class="mt-1 text-sm text-red-600">{{ errorMessage }}</p>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits, createValueHandlers } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindFileInput',

  props: {
    ...baseAdapterProps,
    accept: { type: String, default: undefined },
    multiple: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  setup(props, { emit }) {
    const { handleInput, handleChange } = createValueHandlers(emit);

    const onChange = (event: Event): void => {
      const target = event.target as HTMLInputElement;
      const files = target.files;
      const value: File | FileList | null = props.multiple ? files : (files?.[0] ?? null);

      handleInput(value);
      handleChange(value);
    };

    return { onChange };
  }
});
</script>
