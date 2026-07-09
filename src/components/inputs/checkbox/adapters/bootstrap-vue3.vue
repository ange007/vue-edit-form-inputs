<!-- Bootstrap Vue 3 adapter for Checkbox Input -->
<template>
  <BFormCheckbox
    :id="id"
    :model-value="modelValue"
    :value="value"
    :unchecked-value="uncheckedValue"
    :disabled="disabled"
    :required="required"
    :name="name"
    :switch="isSwitch"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
  >
    {{ label }}
  </BFormCheckbox>
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormCheckbox is a real, valid export at runtime.
import { BFormCheckbox } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: boolean | any
  value?: any
  uncheckedValue?: any
  disabled?: boolean
  required?: boolean
  name?: string
  label?: string
  isSwitch?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: false,
  value: true,
  uncheckedValue: false,
  isSwitch: false
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean | any]
  'input': [value: boolean | any]
  'change': [value: boolean | any]
}>();

const handleInput = (value: boolean | any): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: boolean | any): void => {
  emit('change', value);
};
</script>
