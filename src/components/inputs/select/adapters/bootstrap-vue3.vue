<!-- Bootstrap Vue 3 adapter for Select Input -->
<template>
  <BFormSelect
    :id="id"
    :model-value="modelValue"
    :options="options"
    :disabled="disabled"
    :required="required"
    :name="name"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormSelect is a real, valid export at runtime.
import { BFormSelect } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: any
  options?: any[]
  label?: string
  disabled?: boolean
  required?: boolean
  name?: string
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: null,
  options: () => [],
  label: ''
});

const emit = defineEmits<{
  'update:modelValue': [value: any]
  'input': [value: any]
  'change': [value: any]
}>();

const handleInput = (value: any): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: any): void => {
  emit('change', value);
};
</script>
