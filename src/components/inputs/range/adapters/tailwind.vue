<template>
  <div>
    <label v-if="label" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <div class="flex items-center gap-3">
      <small class="text-xs text-[color:var(--efi-color-text-muted,#666)]">{{ min }}</small>
      <input
        :id="id"
        type="range"
        :value="modelValue"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        :required="required"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="ariaDescribedby"
        :name="name"
        class="flex-1 h-2 rounded-lg appearance-none cursor-pointer bg-[color:var(--efi-color-border,#ced4da)] accent-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        @input="onInputEvent($event)"
        @change="onChangeEvent($event)"
      />
      <small class="text-xs text-[color:var(--efi-color-text-muted,#666)]">{{ max }}</small>
      <strong class="text-sm text-[color:var(--efi-color-text,#333)] w-10 text-right">{{ modelValue }}</strong>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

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
