<template>
  <div>
    <label class="inline-flex items-center gap-2" :class="{ 'opacity-50 cursor-not-allowed': disabled }">
      <input
        :id="id"
        type="checkbox"
        :name="name"
        :disabled="disabled"
        :required="required"
        :checked="isChecked"
        class="h-4 w-4 rounded border-[color:var(--efi-color-border,#ced4da)] text-blue-600 focus:ring-blue-500"
        :aria-invalid="errorMessage ? 'true' : undefined"
        :aria-describedby="ariaDescribedby"
        :class="errorMessage ? 'border-[color:var(--efi-color-danger,#dc3545)]' : ''"
        @change="handleChangeEvent"
      />
      <span v-if="label" class="text-sm text-[color:var(--efi-color-text,#333)]">{{ label }}</span>
    </label>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'TailwindCheckboxInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: [Boolean, Array],
      default: false
    },
    value: {
      type: [String, Number, Boolean],
      default: true
    },
    uncheckedValue: {
      type: [String, Number, Boolean],
      default: false
    },
    label: { type: String, default: '' }
  },

  emits: baseAdapterEmits,

  computed: {
    isChecked(): boolean {
      if (Array.isArray(this.modelValue)) {
        return this.modelValue.includes(this.value);
      }

      return this.modelValue === this.value || this.modelValue === true;
    }
  },

  methods: {
    handleChangeEvent(event: Event): void {
      const checked = (event.target as HTMLInputElement).checked;
      const value = checked ? this.value : this.uncheckedValue;

      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>
