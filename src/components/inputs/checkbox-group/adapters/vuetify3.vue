<!-- Vuetify 3 adapter for Checkbox Group Input -->
<template>
  <div>
    <VCheckbox
      v-for="(option, index) in normalizedOptions"
      :key="index"
      :model-value="isSelected(option.value)"
      :value="option.value"
      :label="option.text"
      :disabled="disabled || option.disabled"
      :hide-details="index < normalizedOptions.length - 1"
      :error-messages="index === normalizedOptions.length - 1 && errorMessage ? [errorMessage] : []"
      @update:model-value="handleCheckboxChange(option.value, $event)"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VCheckbox (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VCheckbox is a real, valid export at runtime.
import { VCheckbox } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: any[]
  options?: any[]
  disabled?: boolean
  errorMessage?: string
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: () => [],
  options: () => []
});

const emit = defineEmits<{
  'update:modelValue': [value: any[]]
  'input': [value: any[]]
  'change': [value: any[]]
}>();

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
</script>
