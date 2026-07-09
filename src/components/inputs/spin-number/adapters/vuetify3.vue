<!-- Vuetify 3 adapter for Spin Number Input -->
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
  >
    <template #append>
      <div class="d-flex flex-column">
        <VBtn
          size="x-small"
          icon
          variant="text"
          :disabled="disabled || readonly || (max !== undefined && modelValue >= max)"
          @click="increment"
        >
          <VIcon size="small">mdi-chevron-up</VIcon>
        </VBtn>
        <VBtn
          size="x-small"
          icon
          variant="text"
          :disabled="disabled || readonly || (min !== undefined && modelValue <= min)"
          @click="decrement"
        >
          <VIcon size="small">mdi-chevron-down</VIcon>
        </VBtn>
      </div>
    </template>
  </VTextField>
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VTextField (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VTextField is a real, valid export at runtime.
import { VTextField } from 'vuetify/components';
// @ts-expect-error — see comment above; VBtn is a real, valid export at runtime.
import { VBtn } from 'vuetify/components';
// @ts-expect-error — see comment above; VIcon is a real, valid export at runtime.
import { VIcon } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: number
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  min?: number
  max?: number
  step?: number
  errorMessage?: string
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: 0,
  step: 1
});

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'input': [value: number]
  'change': [value: number]
}>();

const handleInput = (value: string | number): void => {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  if (!isNaN(numValue)) {
    emit('update:modelValue', numValue);
    emit('input', numValue);
    emit('change', numValue);
  }
};

const increment = (): void => {
  const newValue = (props.modelValue || 0) + (props.step || 1);

  if (props.max === undefined || newValue <= props.max) {
    emit('update:modelValue', newValue);
    emit('input', newValue);
    emit('change', newValue);
  }
};

const decrement = (): void => {
  const newValue = (props.modelValue || 0) - (props.step || 1);

  if (props.min === undefined || newValue >= props.min) {
    emit('update:modelValue', newValue);
    emit('input', newValue);
    emit('change', newValue);
  }
};
</script>
