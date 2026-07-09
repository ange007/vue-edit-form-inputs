<!-- Vuetify 3 adapter for Number Input -->
<template>
  <VTextField
    :id="id"
    :model-value="modelValue"
    type="number"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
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
  modelValue?: number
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
  modelValue: 0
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
