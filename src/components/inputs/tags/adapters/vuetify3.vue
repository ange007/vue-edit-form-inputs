<template>
  <v-combobox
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
    :error="!!errorMessage"
    hide-details="auto"
    @update:model-value="handleInput"
  >
    <template v-if="chips" #chip="{ item, index }">
      <v-chip
        :size="smallChips ? 'small' : 'default'"
        :closable="closableChips"
        :disabled="disabled"
        @click:close="removeTag(index)"
      >
        {{ chipText(item) }}
      </v-chip>
    </template>
  </v-combobox>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
// vuetify's `./components` export has no `types` condition, so tsc cannot resolve it (it works at runtime).
// @ts-expect-error — TS resolution gap only; VCombobox and VChip exist at runtime.
import { VCombobox, VChip } from 'vuetify/components';
import { useUiI18n } from '../../../../composables/useUiI18n';

export default defineComponent({
  name: 'Vuetify3TagsInput',

  components: { VCombobox, VChip },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Array as PropType<string[]>, default: () => [] },
    // Declared so the field's raw `value` attribute does not fall through onto the text input.
    value: { type: null, default: undefined },
    label: { type: String, default: undefined },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    items: { type: Array as PropType<string[]>, default: () => [] },
    chips: { type: Boolean, default: true },
    closableChips: { type: Boolean, default: true },
    multiple: { type: Boolean, default: true },
    smallChips: { type: Boolean, default: false },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  setup() {
    const i18n = useUiI18n();

    return { i18n };
  },

  methods: {
    emitValue(value: string[]): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    },

    handleInput(value: string[]): void {
      this.emitValue(Array.isArray(value) ? value.filter(v => v !== null && v !== undefined) : []);
    },

    // Vuetify 3 hands the slot a list item ({ title, value, raw }), not the bare tag.
    chipText(item: any): string {
      const source = item && typeof item === 'object' ? (item.title ?? item.raw ?? item.value) : item;

      return source == null ? '' : String(source);
    },

    removeTag(index: number): void {
      const currentValue = Array.isArray(this.modelValue) ? [...this.modelValue] : [];

      currentValue.splice(index, 1);
      this.emitValue(currentValue);
    }
  }
});
</script>
