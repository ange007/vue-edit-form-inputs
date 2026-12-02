<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <input
      :id="id"
      type="time"
      :value="modelValue"
      :min="min"
      :max="max"
      :step="step"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :name="name"
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[color:var(--efi-color-surface-muted,#f5f5f5)]"
      :aria-invalid="errorMessage ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      :class="
        errorMessage
          ? 'border-[color:var(--efi-color-danger,#dc3545)]'
          : 'border-[color:var(--efi-color-border,#ced4da)]'
      "
      @input="onInputEvent($event)"
      @change="onChangeEvent($event)"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindTimeInput',

  props: {
    ...baseAdapterProps,
    min: { type: String, default: undefined },
    max: { type: String, default: undefined },
    step: { type: [String, Number], default: undefined }
  },

  emits: baseAdapterEmits,

  methods: {
    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: unknown): void {
      this.$emit('change', value);
    },

    onInputEvent(event: Event): void {
      this.handleInput((event.target as HTMLInputElement).value);
    },

    onChangeEvent(event: Event): void {
      this.handleChange((event.target as HTMLInputElement).value);
    }
  }
});
</script>
