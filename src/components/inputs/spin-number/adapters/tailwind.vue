<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <div
      class="flex w-full items-stretch rounded-md border shadow-sm"
      :class="
        errorMessage
          ? 'border-[color:var(--efi-color-danger,#dc3545)]'
          : 'border-[color:var(--efi-color-border,#ced4da)]'
      "
    >
      <button
        type="button"
        class="px-2 text-[color:var(--efi-color-text-muted,#666)] hover:bg-[color:var(--efi-color-hover,rgba(0,0,0,0.05))] disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="disabled || readonly || (min !== undefined && numericValue <= min)"
        @click="decrement"
      >
        &minus;
      </button>
      <input
        :id="id"
        type="number"
        :value="modelValue"
        :min="min"
        :max="max"
        :step="step"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="ariaDescribedby"
        class="min-w-0 flex-1 border-x border-[color:var(--efi-color-border,#ced4da)] bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[color:var(--efi-color-surface-muted,#f5f5f5)] text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        @input="onInputEvent($event)"
        @change="onChangeEvent($event)"
      />
      <button
        type="button"
        class="px-2 text-[color:var(--efi-color-text-muted,#666)] hover:bg-[color:var(--efi-color-hover,rgba(0,0,0,0.05))] disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="disabled || readonly || (max !== undefined && numericValue >= max)"
        @click="increment"
      >
        &plus;
      </button>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindSpinNumberInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Number,
      default: 0
    },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    step: { type: Number, default: 1 }
  },

  emits: baseAdapterEmits,

  computed: {
    numericValue(): number {
      return Number(this.modelValue) || 0;
    }
  },

  methods: {
    handleInput(value: string | number): void {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (!isNaN(numValue)) {
        this.$emit('update:modelValue', numValue);
        this.$emit('input', numValue);
      }
    },

    handleChange(value: string | number): void {
      const numValue = typeof value === 'string' ? parseFloat(value) : value;

      if (!isNaN(numValue)) {
        this.$emit('change', numValue);
      }
    },

    increment(): void {
      const newValue = this.numericValue + (this.step || 1);

      if (this.max === undefined || newValue <= this.max) {
        this.emitStepped(newValue);
      }
    },

    decrement(): void {
      const newValue = this.numericValue - (this.step || 1);

      if (this.min === undefined || newValue >= this.min) {
        this.emitStepped(newValue);
      }
    },

    emitStepped(value: number): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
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
