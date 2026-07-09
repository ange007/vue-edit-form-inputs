<!-- bootstrap-vue-next (Bootstrap Vue 3) adapter for Radio Input. Renders the full radio
     group (matches the shape of the sibling bootstrap-vue.vue v2 adapter and what
     index.vue actually passes: modelValue + options), not a single radio. -->
<template>
  <BFormRadioGroup
    :id="id"
    :model-value="modelValue"
    :options="options"
    :name="name || id"
    :disabled="disabled"
    :required="required"
    :stacked="stacked"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  />
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormRadioGroup is a real, valid export at runtime.
import { BFormRadioGroup } from 'bootstrap-vue-next';

export interface RadioOption {
  value: unknown
  text: string
  disabled?: boolean
}

interface Props {
  id?: string
  modelValue?: unknown
  options?: RadioOption[]
  name?: string
  label?: string
  disabled?: boolean
  required?: boolean
  stacked?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: null,
  options: () => [],
  name: '',
  label: '',
  stacked: true
});

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
  'input': [value: unknown]
  'change': [value: unknown]
}>();

const handleInput = (value: unknown): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
