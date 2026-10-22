<!-- Bootstrap Vue 3 adapter for Checkbox Group Input -->
<template>
  <BFormCheckboxGroup
    :id="id"
    :model-value="modelValue"
    :options="normalizedOptions"
    :disabled="disabled"
    :required="required"
    :name="name"
    :stacked="stacked"
    :state="errorMessage ? false : null"
    @update:model-value="handleInput"
  >
    <!--
      The option label may be HTML.

      In the bootstrap-vue 2 checkbox group the `html` field (a colored badge,
      which PHP assembles for a worker group) was rendered via v-html. In the
      bootstrap-vue-next group there is only `text`, so it fell back to the
      option VALUE — the group filter showed "2", "3", "4" instead of the group
      badge.

      The group passes only {value, text, disabled} into the option slot, so
      the HTML is looked up here, by value.
    -->
    <template #option="{ value, text }">
      <span
        v-if="htmlByValue[normalizeValue(value)]"
        v-html="htmlByValue[normalizeValue(value)]"
      />
      <span v-else>{{ text }}</span>
    </template>
  </BFormCheckboxGroup>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { normalizeOptions } from '../../../../utils/options';
// TS module-resolution gap between bootstrap-vue-next's package metadata and this project's
// tsconfig (the export genuinely exists and works at runtime/bundling — verified in
// node_modules/bootstrap-vue-next/dist/components/index.d.ts). Only tsc's type-check is affected.
// @ts-expect-error — see comment above; BFormCheckboxGroup is a real, valid export at runtime.
import { BFormCheckboxGroup } from 'bootstrap-vue-next';

interface Props {
  id?: string
  modelValue?: any[]
  options?: any[]
  disabled?: boolean
  required?: boolean
  name?: string
  stacked?: boolean
  errorMessage?: string
}

const props = withDefaults(defineProps<Props>(), {
  id: undefined,
  modelValue: () => [],
  options: () => []
});

const emit = defineEmits<{
  'update:modelValue': [value: any[]]
  'input': [value: any[]]
  'change': [value: any[]]
}>();

// PHP sends {html: '<span class="badge">…</span>', value} for a colored option.
const normalizeValue = (value: unknown): string => String(value ?? '');

// bootstrap-vue-next takes the option label from `text`; the server may send
// `label` (shape from InputsBuilder) or `html` (colored badge).
const normalizedOptions = computed(() => normalizeOptions(props.options));

const htmlByValue = computed<Record<string, string>>(() => {
  const result: Record<string, string> = {};

  normalizedOptions.value.forEach((option: any) => {
    if (option && typeof option === 'object' && option.html) {
      result[normalizeValue(option.value)] = option.html;
    }
  });

  return result;
});

const handleInput = (value: any[]): void => {
  emit('update:modelValue', value);
  emit('input', value);
  emit('change', value);
};
</script>
