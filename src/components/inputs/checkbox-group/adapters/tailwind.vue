<template>
  <div>
    <div class="flex flex-col gap-2" role="group" :aria-describedby="ariaDescribedby">
      <label
        v-for="(option, index) in normalizedOptions"
        :key="index"
        class="inline-flex items-center gap-2"
        :class="{ 'opacity-50 cursor-not-allowed': disabled || option.disabled }"
      >
        <input
          type="checkbox"
          :name="name"
          :value="option.value"
          :checked="isSelected(option.value)"
          :disabled="disabled || option.disabled"
          :aria-invalid="errorMessage ? 'true' : undefined"
          class="h-4 w-4 rounded border-[color:var(--efi-color-border,#ced4da)] text-blue-600 focus:ring-blue-500"
          @change="onCheckboxChangeEvent(option.value, $event)"
        />
        <span class="text-sm text-[color:var(--efi-color-text,#333)]">{{ option.text }}</span>
      </label>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';
import { optionText } from '../../../../utils/options';

export default defineComponent({
  name: 'TailwindCheckboxGroupInput',

  props: {
    ...baseAdapterProps,
    modelValue: {
      type: Array,
      default: () => []
    },
    options: {
      type: Array,
      required: true,
      default: () => []
    }
  },

  emits: baseAdapterEmits,

  computed: {
    normalizedOptions(): Array<{ text: string; value: any; disabled?: boolean }> {
      return this.options.map((option: any) => {
        if (typeof option === 'string' || typeof option === 'number') {
          return { text: String(option), value: option };
        }

        return {
          text: optionText(option),
          value: option.value,
          disabled: option.disabled || false
        };
      });
    }
  },

  methods: {
    isSelected(value: any): boolean {
      return Array.isArray(this.modelValue) && this.modelValue.includes(value);
    },

    handleCheckboxChange(value: any, checked: boolean): void {
      const currentValue = Array.isArray(this.modelValue) ? [...this.modelValue] : [];

      if (checked) {
        if (!currentValue.includes(value)) {
          currentValue.push(value);
        }
      } else {
        const index = currentValue.indexOf(value);

        if (index > -1) {
          currentValue.splice(index, 1);
        }
      }

      this.$emit('update:modelValue', currentValue);
      this.$emit('input', currentValue);
      this.$emit('change', currentValue);
    },

    onCheckboxChangeEvent(value: any, event: Event): void {
      this.handleCheckboxChange(value, (event.target as HTMLInputElement).checked);
    }
  }
});
</script>
