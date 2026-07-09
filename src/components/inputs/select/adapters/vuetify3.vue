<!-- Vuetify 3 adapter for Select Input -->
<template>
  <VSelect
    :id="id"
    :model-value="modelValue"
    :items="items"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VSelect (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VSelect is a real, valid export at runtime.
import { VSelect } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: any
  items?: any[]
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
  modelValue: null,
  items: () => []
});

const emit = defineEmits<{
  'update:modelValue': [value: any]
  'input': [value: any]
  'change': [value: any]
}>();

const handleInput = (value: any): void => {
  emit('update:modelValue', value);
  emit('input', value);
};

const handleChange = (value: any): void => {
  emit('change', value);
};
</script>
