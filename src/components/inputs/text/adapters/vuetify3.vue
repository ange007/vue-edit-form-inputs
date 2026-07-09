<!-- Vuetify 3 adapter for Text Input -->
<template>
  <VTextField
    :id="id"
    :model-value="modelValue"
    :type="type"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
    @change="handleChange"
    @blur="handleBlur"
  />
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VTextField (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VTextField is a real, valid export at runtime.
import { VTextField } from 'vuetify/components';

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

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '',
  type: 'text'
});

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  'input': [value: string | number]
  'change': [value: string | number]
  'blur': [event: Event]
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
</script>
