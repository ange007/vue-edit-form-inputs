<template>
  <v-select
    :id="id"
    :model-value="modelValue"
    :items="vuetifyItems"
    :label="label"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :name="name"
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleInput"
    @change="handleChange"
  />
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { optionText, optionValue } from '../../../../utils/options';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VSelect exists at runtime.
import { VSelect } from 'vuetify/components';

export default defineComponent({
  name: 'Vuetify3SelectInput',

  components: { VSelect },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: null, default: null },
    items: { type: Array as PropType<any[]>, default: () => [] },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  computed: {
    // VSelect reads `title` and `value` of an item: map the shapes every adapter accepts ({ value, text }, { value, label }, a scalar).
    vuetifyItems(): { title: string; value: unknown; props: { disabled: boolean } | undefined }[] {
      return (this.items || []).map((item: any) => ({
        title: optionText(item),
        value: optionValue(item),
        props: item && typeof item === 'object' && item.disabled ? { disabled: true } : undefined
      }));
    }
  },

  methods: {
    handleInput(value: unknown): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: unknown): void {
      this.$emit('change', value);
    }
  }
});
</script>
