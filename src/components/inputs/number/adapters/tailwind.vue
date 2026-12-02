<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <input
      :id="id"
      type="number"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :min="min"
      :max="max"
      :step="step"
      :name="name"
      class="block w-full rounded-md border px-3 py-2 text-sm shadow-sm bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[color:var(--efi-color-surface-muted,#f5f5f5)]"
      :aria-invalid="errorMessage ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      :class="
        errorMessage
          ? 'border-[color:var(--efi-color-danger,#dc3545)]'
          : 'border-[color:var(--efi-color-border,#ced4da)]'
      "
      @input="onInput"
      @change="onChange"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

const parseNumber = (raw: string): number | null => (raw === '' ? null : Number(raw));

export default defineComponent({
  name: 'TailwindNumberInput',

  props: {
    ...baseAdapterProps,
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: [Number, String], default: 1 },
    precision: { type: Number, default: undefined },
    locale: { type: String, default: 'en-US' },
    currencyPrefix: { type: String, default: '' },
    currencySuffix: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  methods: {
    onInput(event: Event): void {
      const value = parseNumber((event.target as HTMLInputElement).value);

      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    onChange(event: Event): void {
      this.$emit('change', parseNumber((event.target as HTMLInputElement).value));
    }
  }
});
</script>
