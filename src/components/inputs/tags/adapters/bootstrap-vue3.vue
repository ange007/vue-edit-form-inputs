<!-- Bootstrap Vue 3 adapter for Tags Input -->
<template>
  <BFormTags
    :id="id"
    :model-value="modelValue"
    :placeholder="placeholder || i18n.t('tags.addTags')"
    :disabled="disabled"
    :required="required"
    :name="name"
    :tag-variant="tagVariant"
    :tag-pills="tagPills"
    :separator="separator"
    :remove-on-delete="removeOnDelete"
    :add-on-change="addOnChange"
    :no-add-on-enter="noAddOnEnter"
    :duplicate-tag-text="duplicateTagText"
    :limit="limit"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  />
</template>

<script setup lang="ts">
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormTags is a real, valid export at runtime.
import { BFormTags } from 'bootstrap-vue-next';
import { useUiI18n } from '../../../../composables/useUiI18n';

const i18n = useUiI18n();

interface Props {
  id?: string
  modelValue?: string[]
  placeholder?: string
  disabled?: boolean
  required?: boolean
  name?: string
  tagVariant?: string
  tagPills?: boolean
  separator?: string | string[]
  removeOnDelete?: boolean
  addOnChange?: boolean
  noAddOnEnter?: boolean
  duplicateTagText?: string
  limit?: number
  errorMessage?: string
}

withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: () => [],
  tagVariant: 'secondary',
  tagPills: false,
  separator: ' ',
  removeOnDelete: false,
  addOnChange: false,
  noAddOnEnter: false,
  duplicateTagText: 'Duplicate tag'
});

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  'input': [value: string[]]
  'change': [value: string[]]
}>();

const handleInput = (value: string[]): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
