<!-- Bootstrap Vue 3 adapter for Time Input -->
<template>
  <BFormInput
    :id="id"
    type="time"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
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
// @ts-expect-error — see comment above; BFormInput is a real, valid export at runtime.
import { BFormInput } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '',
  label: ''
});

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'input': [value: string]
  'change': [value: string]
}>();

const handleInput = (value: string): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: string): void => {
  emit('change', value);
};
</script>
