<!-- bootstrap-vue-next (Bootstrap Vue 3) adapter for Text Input. Vue3 v-model convention:
     :model-value + @update:model-value (matches bootstrap-vue-next's actual API). -->
<template>
  <BFormInput
    :id="id"
    :type="type"
    :model-value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
    @change="handleChange"
    @blur="handleBlur"
    @focus="handleFocus"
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
  modelValue?: string | number
  type?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  errorMessage?: string
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '',
  type: 'text',
  label: '',
  placeholder: '',
  disabled: false,
  readonly: false,
  required: false,
  name: '',
  errorMessage: ''
});

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  'input': [value: string | number]
  'change': [value: string | number]
  'blur': [event: Event]
  'focus': [event: Event]
}>();

const handleInput = (value: string | number): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: string | number): void => {
  emit('change', value);
};

const handleBlur = (event: Event): void => {
  emit('blur', event);
};

const handleFocus = (event: Event): void => {
  emit('focus', event);
};
</script>
