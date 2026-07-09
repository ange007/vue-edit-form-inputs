<!-- Vuetify 3 adapter for Time Input -->
<template>
  <VMenu
    v-model="menu"
    :close-on-content-click="false"
    transition="scale-transition"
    offset-y
    min-width="auto"
  >
    <template #activator="{ props: activatorProps }">
      <VTextField
        :id="id"
        :model-value="modelValue"
        :label="label"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        :error-messages="errorMessage ? [errorMessage] : []"
        prepend-icon="mdi-clock-outline"
        v-bind="activatorProps"
      />
    </template>
    <VTimePicker
      v-if="menu"
      :model-value="modelValue"
      :format="format"
      :use-seconds="useSeconds"
      :disabled="disabled"
      @update:model-value="handleTimeChange"
    />
  </VMenu>
</template>

<script setup lang="ts">
import { ref } from 'vue';
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VMenu/VTextField/VTimePicker (verified:
// node_modules/vuetify/lib/components/index.d.ts). Runtime/bundling (Vite) resolves this
// correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VMenu/VTextField/VTimePicker are real, valid exports at runtime.
import { VMenu, VTextField, VTimePicker } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  format?: '24hr' | 'ampm'
  useSeconds?: boolean
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: '',
  format: '24hr',
  useSeconds: false
});

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'input': [value: string]
  'change': [value: string]
}>();

const menu = ref(false);

const handleTimeChange = (value: string): void => {
  menu.value = false;
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
