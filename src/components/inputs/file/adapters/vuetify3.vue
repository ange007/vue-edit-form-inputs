<!-- Vuetify 3 adapter for File Input -->
<template>
  <VFileInput
    :id="id"
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :accept="accept"
    :multiple="multiple"
    :chips="chips"
    :show-size="showSize"
    :counter="counter"
    :prepend-icon="prependIcon"
    :clearable="clearable"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
  />
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VFileInput (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VFileInput is a real, valid export at runtime.
import { VFileInput } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: File | File[] | null
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  accept?: string
  multiple?: boolean
  chips?: boolean
  showSize?: boolean
  counter?: boolean
  prependIcon?: string
  clearable?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: null,
  chips: false,
  showSize: false,
  counter: false,
  prependIcon: 'mdi-paperclip',
  clearable: true
});

const emit = defineEmits<{
  'update:modelValue': [value: File | File[] | null]
  'input': [value: File | File[] | null]
  'change': [value: File | File[] | null]
}>();

const handleInput = (value: File | File[] | null): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
