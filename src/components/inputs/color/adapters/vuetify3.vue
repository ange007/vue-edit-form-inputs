<!-- Vuetify 3 adapter for Color Input -->
<template>
  <VColorPicker
    :id="id"
    :model-value="modelValue"
    :disabled="disabled"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
  />
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VColorPicker (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VColorPicker is a real, valid export at runtime.
import { VColorPicker } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: string
  disabled?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '#000000'
});

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'input': [value: string]
  'change': [value: string]
}>();

const handleInput = (value: string): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
