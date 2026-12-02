<template>
  <div role="group">
    <v-checkbox
      v-for="(option, index) in normalizedOptions"
      :key="index"
      :model-value="isSelected(option.value)"
      :label="option.text"
      :disabled="disabled || option.disabled"
      :readonly="readonly"
      color="primary"
      density="compact"
      hide-details
      :error="!!errorMessage"
      @update:model-value="handleCheckboxChange(option.value, $event)"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { optionText } from '../../../../utils/options';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VCheckbox exists at runtime.
import { VCheckbox } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3CheckboxGroupInput',

  components: { VCheckbox },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Array as PropType<any[]>, default: () => [] },
    options: { type: Array as PropType<any[]>, default: () => [] },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  computed: {
    normalizedOptions(): { text: string; value: any; disabled?: boolean }[] {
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
    }
  }
});
</script>
