<!-- Bootstrap Vue 3 adapter for Textarea Input -->
<template>
  <BFormTextarea
    :id="id"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :rows="rows"
    :max-rows="maxRows"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
    @blur="handleBlur"
  />
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormTextarea is a real, valid export at runtime.
import { BFormTextarea } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  rows?: number
  maxRows?: number
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '',
  label: '',
  rows: 3,
  maxRows: undefined
});

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'input': [value: string]
  'change': [value: string]
  'blur': [event: Event]
}>();

const handleInput = (value: string): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: string): void => {
  emit('change', value);
};

const handleBlur = (event: Event): void => {
  emit('blur', event);
};
</script>
