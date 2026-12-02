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
      <span class="text-sm text-[color:var(--efi-color-text-muted,#666)]">{{ modelValue }}</span>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindColorInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: String, default: '#000000' }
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
