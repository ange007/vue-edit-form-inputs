<template>
  <div class="code-input-wrapper">
    <!-- An editor engine (registerEditorEngine) mounts here; without one the textarea below is the whole input. -->
    <div v-show="engineActive" ref="host" class="code-engine" :style="{ height: height, minHeight: '120px' }"></div>
    <textarea
      v-show="!engineActive"
      :value="textValue"
      :style="{ height: height, minHeight: '120px' }"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :aria-describedby="ariaDescribedby"
      :class="sc('efi-control efi-control--mono')"
      @input="onCodeChange"
    ></textarea>
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId, toTextValue } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';
import { useTextEngine } from '../../../composables/useTextEngine';

export default defineComponent({
  name: 'CodeInput',

  props: {
    ...baseInputProps,
    height: { type: String, default: '300px' },
    language: { type: String, default: '' },
    // Name of a registered editor engine (registerEditorEngine); '' = the 'default' engine, if any.
    engine: { type: String, default: '' },
    engineOptions: { type: Object, default: () => ({}) }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup(props, { emit }) {
    const { sc } = useShellClasses();
    const { host, engineActive } = useTextEngine('code', props, emit);

    return { sc, i18n: useUiI18n(), host, engineActive };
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
    textValue(): string {
      return toTextValue(this.modelValue);
    },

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
  font-family: var(--efi-font-family-mono, 'Courier New', Courier, monospace);
  font-size: var(--efi-font-size-sm, 0.875rem);
  line-height: 1.5;
  resize: vertical;
  tab-size: 2;
}
</style>
