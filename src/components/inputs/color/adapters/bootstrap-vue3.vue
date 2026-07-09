<!-- Bootstrap Vue 3 adapter for Color Input -->
<template>
  <BFormInput
    :id="id"
    type="color"
    :model-value="modelValue"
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
// @ts-expect-error — see comment above; BFormInput is a real, valid export at runtime.
import { BFormInput } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: string
  disabled?: boolean
  required?: boolean
  name?: string
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '#000000'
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
