<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <select
      :id="id"
      :value="modelValue"
      :multiple="multiple"
      :disabled="disabled"
      :required="required"
      :name="name"
      class="efi-select-chevron block w-full rounded-md border px-3 py-2 text-sm shadow-sm bg-[color:var(--efi-color-surface,#fff)] text-[color:var(--efi-color-text,#333)] focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-60 disabled:bg-[color:var(--efi-color-surface-muted,#f5f5f5)]"
      :aria-invalid="errorMessage ? 'true' : undefined"
      :aria-describedby="ariaDescribedby"
      :class="
        errorMessage
          ? 'border-[color:var(--efi-color-danger,#dc3545)]'
          : 'border-[color:var(--efi-color-border,#ced4da)]'
      "
      @change="handleSelectChange"
    >
      <option v-for="(option, index) in options" :key="index" :value="option.value" :disabled="option.disabled">
        {{ optionText(option) }}
      </option>
    </select>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';
import { optionText } from '../../../../utils/options';

export default defineComponent({
  name: 'TailwindSelectInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: [String, Number, Array, Object, null], default: null },
    options: {
      type: Array as PropType<Array<{ value: unknown; text: string; disabled?: boolean }>>,
      default: () => []
    },
    multiple: { type: Boolean, default: false }
  },

  emits: baseAdapterEmits,

  methods: {
    optionText,

    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: unknown): void {
      this.$emit('change', value);
    },

    handleSelectChange(event: Event): void {
      const select = event.target as HTMLSelectElement;
      const value = this.multiple ? Array.from(select.selectedOptions).map(opt => opt.value) : select.value;

      this.handleInput(value);
      this.handleChange(value);
    }
  }
});
</script>
