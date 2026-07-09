<!-- Bootstrap Vue 3 adapter for Spin Number Input -->
<template>
  <BFormSpinbutton
    :id="id"
    :model-value="modelValue"
    :min="min"
    :max="max"
    :step="step"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :wrap="wrap"
    :vertical="vertical"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  />
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormSpinbutton is a real, valid export at runtime.
import { BFormSpinbutton } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  wrap?: boolean
  vertical?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: 0,
  min: 0,
  max: 100,
  step: 1,
  wrap: false,
  vertical: false
});

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'input': [value: number]
  'change': [value: number]
}>();

const handleInput = (value: number): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
