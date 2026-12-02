<template>
  <div class="rich-text-input-wrapper">
    <!-- An editor engine (registerEditorEngine) mounts here; without one the textarea below is the whole input. -->
    <div v-show="engineActive" ref="host" class="rich-text-engine"></div>
    <textarea
      v-show="!engineActive"
      :value="modelValue"
      class="rich-text-textarea"
      :class="sc('efi-control')"
      rows="8"
      :placeholder="placeholder || i18n.t('richText.placeholder')"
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
import { defineComponent } from 'vue';
import { useShellClasses } from '../../../composables/useShellClasses';
import { useUiI18n } from '../../../composables/useUiI18n';
import { useTextEngine } from '../../../composables/useTextEngine';

export default defineComponent({
  props: {
    modelValue: {
      type: String,
      default: ''
    },
    label: { type: String, default: '' },
    name: { type: String, default: '' },
    id: { type: String, default: '' },
    disabled: { type: Boolean, default: false },
    readonly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    helpText: { type: String, default: '' },
    errorMessage: { type: String, default: '' },
    ariaDescribedby: { type: String, default: undefined },
    // Name of a registered editor engine (registerEditorEngine); '' = the 'default' engine, if any.
    engine: { type: String, default: '' },
    engineOptions: { type: Object, default: () => ({}) }
  },

  emits: ['update:modelValue', 'change'],

  setup(props, { emit }) {
    const { host, engineActive } = useTextEngine('rich-text', props, emit);

    const { sc } = useShellClasses();

    return { i18n: useUiI18n(), sc, host, engineActive };
  },

  data() {
    return { mounted: false };
  },

  mounted() {
    this.mounted = true;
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

/* The look is the shell's text control (`efi-control`); this is only the textarea's own sizing. */
.rich-text-textarea {
  min-height: 150px;
  resize: vertical;
}

.rich-text-textarea:disabled {
  cursor: not-allowed;
}
</style>
