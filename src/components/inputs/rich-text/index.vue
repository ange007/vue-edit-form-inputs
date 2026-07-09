<template>
  <div class="rich-text-input-wrapper">
    <div class="rich-text-notice">
      <strong>{{ i18n.t('richText.fallbackInfo') }}</strong> {{ i18n.t('richText.fallbackText') }}
    </div>
    <textarea
      :value="modelValue"
      class="rich-text-textarea"
      rows="8"
      :placeholder="placeholder || i18n.t('richText.placeholder')"
      :disabled="disabled"
      :readonly="readonly"
      @input="handleInput"
    ></textarea>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useUiI18n } from '../../../composables/useUiI18n';

export default defineComponent({
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    // Inherit base props
    label: { type: String, default: '' },
    name: { type: String, default: '' },
    id: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    helpText: { type: String, default: '' },
    errorMessage: { type: String, default: '' }
  },

  emits: ['update:modelValue', 'change'],

  setup() {
    return { i18n: useUiI18n() };
  },

  methods: {
    handleInput(event) {
      const target = event.target;

      this.$emit('update:modelValue', target.value);
      this.$emit('change', target.value);
    }
  }
});
</script>

<style scoped>
.rich-text-input-wrapper {
  width: 100%;
}

/* Minimal info notice */
.rich-text-notice {
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  background-color: #f8f9fa;
  border-left: 3px solid #0066cc;
  border-radius: 4px;
  font-size: 0.875rem;
  color: #495057;
}

/* Minimal textarea */
.rich-text-textarea {
  width: 100%;
  padding: 0.5rem;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.5;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #fff;
  min-height: 150px;
  resize: vertical;
  transition: border-color 0.15s ease-in-out;
}

.rich-text-textarea:focus {
  outline: none;
  border-color: #0066cc;
}

.rich-text-textarea:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}
</style>
