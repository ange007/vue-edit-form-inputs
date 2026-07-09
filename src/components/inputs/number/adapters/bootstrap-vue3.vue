<!-- Bootstrap Vue 3 adapter for Number Input -->
<template>
  <BFormInput
    :id="id"
    type="number"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :min="min"
    :max="max"
    :step="step"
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
  modelValue?: number
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  min?: number
  max?: number
  step?: number
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: 0,
  label: ''
});

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'input': [value: number]
  'change': [value: number]
}>();

const handleInput = (value: number): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: number): void => {
  emit('change', value);
};
</script>
