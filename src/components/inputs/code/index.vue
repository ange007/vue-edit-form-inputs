<template>
  <div class="code-input-wrapper">
    <div class="alert alert-info mb-2">
      <strong>{{ i18n.t('code.fallbackInfo') }}</strong> {{ i18n.t('code.fallbackText') }}
    </div>
    <textarea
      :value="modelValue"
      :style="{ height: height, minHeight: '120px' }"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      class="form-control font-monospace"
      @input="onCodeChange"
    ></textarea>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';

export default defineComponent({
  name: 'CodeInput',

  props: {
    ...baseInputProps,
    height: { type: String, default: '300px' }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup() {
    return { i18n: useUiI18n() };
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        native: null
      }
    };
  },

  computed: {
    adapterComponent() {
      return null;
    }
  },

  methods: {
    onCodeChange(event: Event) {
      const target = event.target as HTMLTextAreaElement;

      this.$emit('update:modelValue', target.value);
      this.$emit('change', target.value);
    }
  }
});
</script>

<style scoped>
.code-input-wrapper {
  width: 100%;
}

textarea {
  font-family: 'Courier New', Courier, monospace;
  font-size: 0.875rem;
  line-height: 1.5;
  resize: vertical;
  tab-size: 2;
}
</style>
