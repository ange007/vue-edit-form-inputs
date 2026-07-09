<template>
  <div class="tags-bootstrap-wrapper">
    <b-form-tags
      :id="id"
      :value="tagsValue"
      :disabled="disabled"
      :placeholder="placeholder || i18n.t('tags.addTag')"
      :state="inputState"
      tag-pills
      tag-variant="primary"
      :add-button-text="i18n.t('tags.add')"
      separator=","
      @input="onInput"
    />
    <div v-if="errorMessage" class="invalid-feedback d-block">{{ errorMessage }}</div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps } from '../../../../composables/baseInput';
import { useUiI18n } from '../../../../composables/useUiI18n';

export default defineComponent({
  name: 'BootstrapTagsAdapter',

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'input', 'change'],

  setup() {
    return { i18n: useUiI18n() };
  },

  computed: {
    tagsValue(): string[] {
      if (Array.isArray(this.modelValue)) {
return this.modelValue as string[];
}

      if (typeof this.modelValue === 'string' && (this.modelValue as string).length > 0) {
        return (this.modelValue as string)
          .split(',')
          .map((t: string) => t.trim())
          .filter(Boolean);
      }

      return [];
    },

    inputState(): boolean | null {
      return this.errorMessage ? false : null;
    }
  },

  methods: {
    onInput(tags: string[]) {
      this.$emit('update:modelValue', tags);
      this.$emit('input', tags);
      this.$emit('change', tags);
    }
  }
});
</script>
