<!-- Vuetify 3 adapter for Date Input -->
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
        :model-value="formattedDate"
        :label="label"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :name="name"
        :error-messages="errorMessage ? [errorMessage] : []"
        prepend-icon="mdi-calendar"
        v-bind="activatorProps"
      />
    </template>
    <VDatePicker
      :model-value="modelValue"
      :min="min"
      :max="max"
      :disabled="disabled"
      @update:model-value="handleDateChange"
    />
  </VMenu>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VMenu/VTextField/VDatePicker (verified:
// node_modules/vuetify/lib/components/index.d.ts). Runtime/bundling (Vite) resolves this
// correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VMenu, VTextField, VDatePicker are real, valid exports at runtime.
import { VMenu, VTextField, VDatePicker } from 'vuetify/components';

interface Props {
  id?: string
  modelValue?: string
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  min?: string
  max?: string
  errorMessage?: string
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: ''
});

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'input': [value: string]
  'change': [value: string]
}>();

const menu = ref(false);

const formattedDate = computed(() => {
  if (!props.modelValue) {
return '';
}

  try {
    const date = new Date(props.modelValue);

    return date.toLocaleDateString();
  } catch {
    return props.modelValue;
  }
});

const handleDateChange = (value: string): void => {
  menu.value = false;
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
