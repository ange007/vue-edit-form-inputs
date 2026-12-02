<template>
  <div>
    <!-- An editor engine (registerEditorEngine) mounts here; without one the textarea below is the whole input. -->
    <div v-show="engineActive" ref="host" class="editor-engine"></div>
    <textarea
      v-show="!engineActive"
      :value="textValue"
      :class="sc('efi-control')"
      rows="10"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-describedby="ariaDescribedby"
      @input="handleInput"
    ></textarea>
    <!-- Only once mounted (the engine is looked up on mount) and only when none is registered. -->
    <small v-if="mounted && !engineActive" :class="sc('efi-help')">{{ i18n.t('richText.noEngine') }}</small>
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent } from 'vue';
import { useUiI18n } from '../../../composables/useUiI18n';
import { baseInputProps, generateInputId, toTextValue } from '../../../composables/baseInput';
import { useTextEngine } from '../../../composables/useTextEngine';

/**
 * Plain-textarea fallback for the `editor` type.
 * An editor engine (registerEditorEngine) takes the textarea's place; the project-level RichEditorPlugin
 * (registered for `editor`) overrides this component altogether. Without either, this is the input.
 */
export default defineComponent({
  name: 'EditorInput',

  props: {
    ...baseInputProps,
    // Name of a registered editor engine (registerEditorEngine); '' = the 'default' engine, if any.
    engine: { type: String, default: '' },
    engineOptions: { type: Object, default: () => ({}) }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup(props, { emit }) {
    const { sc } = useShellClasses();
    const { host, engineActive } = useTextEngine('editor', props, emit);

    return { sc, i18n: useUiI18n(), host, engineActive };
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: { native: null },
      mounted: false
    };
  },

  computed: {
    textValue(): string {
      return toTextValue(this.modelValue);
    },

    adapterComponent() {
      return null;
    }
  },

  mounted() {
    this.mounted = true;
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
