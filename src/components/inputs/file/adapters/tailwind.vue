<!-- A native <input type="file"> is uncontrolled (browsers refuse to set .value): never bind :value, read event.target.files on change. -->
<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <input
      :id="id"
      type="file"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      :required="required"
      :name="name"
      class="block w-full text-sm text-[color:var(--efi-color-text,#333)] border rounded-md cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-3 file:border-0 file:bg-[color:var(--efi-color-surface-muted,#f5f5f5)] file:text-[color:var(--efi-color-text,#333)] file:text-sm file:font-medium"
      :aria-invalid="errorMessage ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      :class="
        errorMessage
          ? 'border-[color:var(--efi-color-danger,#dc3545)]'
          : 'border-[color:var(--efi-color-border,#ced4da)]'
      "
      @change="onChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindFileInput',

  props: {
    ...baseAdapterProps,
    accept: { type: String, default: undefined },
    multiple: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  methods: {
    onChange(event: Event): void {
      const files = (event.target as HTMLInputElement).files;
      const value: File | FileList | null = this.multiple ? files : (files?.[0] ?? null);

      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>
