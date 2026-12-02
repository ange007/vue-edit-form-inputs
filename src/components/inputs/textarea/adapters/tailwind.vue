<template>
  <div>
    <label v-if="label" :for="id" class="block text-sm font-medium text-[color:var(--efi-color-text,#333)] mb-1">{{
      label
    }}</label>
    <textarea
      :id="id"
      :value="textValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :name="name"
      :rows="rows"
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
    ></textarea>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';
import { toTextValue } from '../../../../composables/baseInput';

export default defineComponent({
  name: 'TailwindTextareaInput',

  props: {
    ...baseAdapterProps,
    rows: { type: Number, default: 3 }
  },

  emits: baseAdapterEmits,

  computed: {
    textValue(): string {
      return toTextValue(this.modelValue);
    }
  },

  methods: {
    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: unknown): void {
      this.$emit('change', value);
    },

    onInputEvent(event: Event): void {
      this.handleInput((event.target as HTMLTextAreaElement).value);
    },

    onChangeEvent(event: Event): void {
      this.handleChange((event.target as HTMLTextAreaElement).value);
    }
  }
});
</script>
