<template>
  <b-form-tags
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

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
// bootstrap-vue-next's package metadata does not resolve under this tsconfig (the export exists at runtime).
// @ts-expect-error — TS resolution gap only; BFormTags exists at runtime.
import { BFormTags } from 'bootstrap-vue-next';
import { useUiI18n } from '../../../../composables/useUiI18n';

export default defineComponent({
  name: 'BootstrapVue3TagsInput',

  components: { BFormTags },

  props: {
    id: { type: String, default: undefined },
    modelValue: { type: Array as PropType<string[]>, default: () => [] },
    placeholder: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    tagVariant: { type: String, default: 'secondary' },
    tagPills: { type: Boolean, default: false },
    separator: { type: [String, Array] as PropType<string | string[]>, default: ' ' },
    removeOnDelete: { type: Boolean, default: false },
    addOnChange: { type: Boolean, default: false },
    noAddOnEnter: { type: Boolean, default: false },
    duplicateTagText: { type: String, default: 'Duplicate tag' },
    limit: { type: Number, default: undefined },
    errorMessage: { type: String, default: undefined }
  },

  emits: ['update:modelValue', 'input', 'change'],

  setup() {
    const i18n = useUiI18n();

    return { i18n };
  },

  methods: {
    handleInput(value: string[]): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>
