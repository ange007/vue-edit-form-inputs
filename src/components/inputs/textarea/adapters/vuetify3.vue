<!-- Vuetify 3 adapter for Textarea Input -->
<template>
  <VTextarea
    :id="id"
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :rows="rows"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VTextarea (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VTextarea is a real, valid export at runtime.
import { VTextarea } from 'vuetify/components';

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
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '',
  rows: 3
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
