<template>
  <div>
    <label class="inline-flex items-center gap-2 cursor-pointer" :class="{ 'opacity-50 cursor-not-allowed': disabled }">
      <span class="relative inline-block h-6 w-11 shrink-0">
        <input
          :id="id"
          type="checkbox"
          class="peer sr-only"
          :checked="modelValue"
          :disabled="disabled"
          :required="required"
          :name="name"
          :aria-invalid="errorMessage ? 'true' : undefined"
          :aria-describedby="ariaDescribedby"
          @change="onChangeEvent($event)"
        />
        <span
          class="absolute inset-0 rounded-full bg-[color:var(--efi-color-border-strong,#999)] transition-colors peer-checked:bg-blue-600"
          :class="{ 'bg-blue-600': modelValue }"
        ></span>
        <span
          class="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[color:var(--efi-color-surface,#fff)] shadow transition-transform"
          :class="{ 'translate-x-5': modelValue }"
        ></span>
      </span>
      <span v-if="label" class="text-sm text-[color:var(--efi-color-text,#333)]">{{ label }}</span>
    </label>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindSwitchInput',

  props: {
    ...baseAdapterProps,
    modelValue: { type: Boolean, default: false },
    label: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  methods: {
    handleChange(value: boolean): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    },

    onChangeEvent(event: Event): void {
      this.handleChange((event.target as HTMLInputElement).checked);
    }
  }
});
</script>
