<!-- Vuetify 3 adapter for Range/Slider Input -->
<template>
  <VSlider
    :id="id"
    :model-value="modelValue"
    :label="label"
    :disabled="disabled"
    :readonly="readonly"
    :min="min"
    :max="max"
    :step="step"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
  />
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VSlider (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VSlider is a real, valid export at runtime.
import { VSlider } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: number
  label?: string
  disabled?: boolean
  readonly?: boolean
  min?: number
  max?: number
  step?: number
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: 0,
  min: 0,
  max: 100,
  step: 1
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
