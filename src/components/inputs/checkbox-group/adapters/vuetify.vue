<!-- Vuetify 2 adapter for Checkbox Group Input. Resolved via global string-tag (host
     registers Vuetify's components globally), so this file has no typed import/bundle
     dependency on the `vuetify` package. Vuetify 2's v-checkbox uses the :input-value +
     @change v-model convention (NOT :model-value/@update:model-value, which is Vuetify
     3's Vue3-only convention — see adapters/vuetify3.vue). -->
<template>
  <div>
    <v-checkbox
      v-for="(option, index) in normalizedOptions"
      :key="index"
      :input-value="isSelected(option.value)"
      :value="option.value"
      :label="option.text"
      :disabled="disabled || option.disabled"
      :hide-details="index < normalizedOptions.length - 1"
      :error-messages="index === normalizedOptions.length - 1 && errorMessage ? [errorMessage] : []"
      @change="handleCheckboxChange(option.value, $event)"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import { baseAdapterProps, baseAdapterEmits } from '../../../../composables/adapterHelpers';

export default defineComponent({
  name: 'VuetifyCheckboxGroupInput',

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

  setup(props, { emit }) {
    const normalizedOptions = computed(() => {
      return props.options.map((option: any) => {
        if (typeof option === 'string' || typeof option === 'number') {
          return { text: String(option), value: option };
        }

        return {
          text: option.text || option.label || String(option.value),
          value: option.value,
          disabled: option.disabled || false
        };
      });
    });

    const isSelected = (value: any): boolean => {
      return Array.isArray(props.modelValue) && props.modelValue.includes(value);
    };

    const handleCheckboxChange = (value: any, checked: boolean): void => {
      const currentValue = Array.isArray(props.modelValue) ? [...props.modelValue] : [];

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

      emit('update:modelValue', currentValue);
      emit('input', currentValue);
      emit('change', currentValue);
    };

    return {
      normalizedOptions,
      isSelected,
      handleCheckboxChange
    };
  }
});
</script>
