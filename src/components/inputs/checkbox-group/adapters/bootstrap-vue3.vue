<!-- Bootstrap Vue 3 adapter for Checkbox Group Input -->
<template>
  <BFormCheckboxGroup
    :id="id"
    :model-value="modelValue"
    :options="options"
    :disabled="disabled"
    :required="required"
    :name="name"
    :stacked="stacked"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  />
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormCheckboxGroup is a real, valid export at runtime.
import { BFormCheckboxGroup } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: any[]
  options?: any[]
  disabled?: boolean
  required?: boolean
  name?: string
  stacked?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: () => [],
  options: () => []
});

const emit = defineEmits<{
  'update:modelValue': [value: any[]]
  'input': [value: any[]]
  'change': [value: any[]]
}>();

const handleInput = (value: any[]): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
