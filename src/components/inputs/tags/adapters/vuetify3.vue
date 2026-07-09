<!-- Vuetify 3 adapter for Tags Input -->
<template>
  <VCombobox
    :id="id"
    :model-value="modelValue"
    :label="label"
    :placeholder="placeholder || i18n.t('tags.addTags')"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :items="items"
    :chips="chips"
    :closable-chips="closableChips"
    :multiple="multiple"
    :small-chips="smallChips"
    :error-messages="errorMessage ? [errorMessage] : []"
    @update:model-value="handleInput"
  >
    <template v-if="chips" #chip="{ item, index }">
      <VChip
        :size="smallChips ? 'small' : 'default'"
        :closable="closableChips"
        :disabled="disabled"
        @click:close="removeTag(index)"
      >
        {{ item }}
      </VChip>
    </template>
  </VCombobox>
</template>

<script setup lang="ts">
// vuetify's package.json exports["./components"] has no explicit `types` condition (upstream
// packaging gap) — TS can't resolve declarations for this subpath even though the .d.ts file
// genuinely exists and exports VCombobox (verified: node_modules/vuetify/lib/components/index.d.ts).
// Runtime/bundling (Vite) resolves this correctly; only tsc's type-check is affected.
// @ts-expect-error — see comment above; VCombobox is a real, valid export at runtime.
import { VCombobox } from 'vuetify/components';
// @ts-expect-error — see comment above; VChip is a real, valid export at runtime.
import { VChip } from 'vuetify/components';
import { useUiI18n } from '../../../../composables/useUiI18n';

const i18n = useUiI18n();

interface Props {
  id?: string
  modelValue?: string[]
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  name?: string
  items?: string[]
  chips?: boolean
  closableChips?: boolean
  multiple?: boolean
  smallChips?: boolean
  errorMessage?: string
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: () => [],
  items: () => [],
  chips: true,
  closableChips: true,
  multiple: true,
  smallChips: false
});

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  'input': [value: string[]]
  'change': [value: string[]]
}>();

const handleInput = (value: string[]): void => {
  const cleanValue = Array.isArray(value)
    ? value.filter(v => v !== null && v !== undefined)
    : [];

  emit('update:modelValue', cleanValue);
  emit('input', cleanValue);
  emit('change', cleanValue);
};

const removeTag = (index: number): void => {
  const currentValue = Array.isArray(props.modelValue) ? [...props.modelValue] : [];

  currentValue.splice(index, 1);

  emit('update:modelValue', currentValue);
  emit('input', currentValue);
  emit('change', currentValue);
};
</script>
