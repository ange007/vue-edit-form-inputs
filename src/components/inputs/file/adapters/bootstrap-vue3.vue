<!-- Bootstrap Vue 3 adapter for File Input -->
<template>
  <BFormFile
    :id="id"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :name="name"
    :accept="accept"
    :multiple="multiple"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormFile is a real, valid export at runtime.
import { BFormFile } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: File | File[] | null
  label?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  name?: string
  accept?: string
  multiple?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: null,
  label: ''
});

const emit = defineEmits<{
  'update:modelValue': [value: File | File[] | null]
  'input': [value: File | File[] | null]
  'change': [value: File | File[] | null]
}>();

const handleInput = (value: File | File[] | null): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: File | File[] | null): void => {
  emit('change', value);
};
</script>
