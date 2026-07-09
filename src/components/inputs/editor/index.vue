<template>
  <textarea
    :value="modelValue"
    class="form-control"
    rows="10"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    @input="handleInput"
  ></textarea>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

/**
 * Plain-textarea fallback for the `editor` type.
 * The project-level RichEditorPlugin (registered for `editor`) overrides this
 * and provides Quill. This component is only rendered when no plugin is registered.
 */
export default defineComponent({
  name: 'EditorInput',

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: { native: null }
    };
  },

  computed: {
    adapterComponent() {
 return null;
}
  },

  methods: {
    handleInput(event: Event) {
      const value = (event.target as HTMLTextAreaElement).value;

      this.$emit('update:modelValue', value);
      this.$emit('input', value);
      this.$emit('change', value);
    }
  }
});
</script>
