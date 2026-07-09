<!-- Vuetify 3 adapter for Radio Input. Renders the full radio group (matches the shape of
     the sibling vuetify.vue v2 adapter and what index.vue actually passes: modelValue +
     options), not a single radio. -->
<template>
  <VRadioGroup
    :id="id"
    :model-value="modelValue"
    :label="label"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
  >
    <VRadio
      v-for="(option, index) in options"
      :key="index"
      :label="option.text"
      :value="option.value"
      :disabled="option.disabled"
    />
  </VRadioGroup>
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VRadioGroup, VRadio (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VRadioGroup, VRadio are real, valid exports at runtime.
import { VRadioGroup, VRadio } from 'vuetify/components';

export interface RadioOption {
  value: unknown
  text: string
  disabled?: boolean
}

interface Props {
  id?: string
  modelValue?: unknown
  options?: RadioOption[]
  label?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: null,
  options: () => []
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
