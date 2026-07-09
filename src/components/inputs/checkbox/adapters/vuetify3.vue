<!-- Vuetify 3 adapter for Checkbox Input -->
<template>
  <VCheckbox
    :id="id"
    :model-value="modelValue"
    :value="value"
    :label="label"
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
// genuinely exists and exports VCheckbox (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VCheckbox is a real, valid export at runtime.
import { VCheckbox } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: boolean | any
  value?: any
  label?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: false,
  value: true
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean | any]
  'input': [value: boolean | any]
  'change': [value: boolean | any]
}>();

const handleInput = (value: boolean | any): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
