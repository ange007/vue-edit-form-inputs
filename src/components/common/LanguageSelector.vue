<template>
  <select v-model="localValue" :class="['efi-language-selector', selectorClass]" :aria-label="label">
    <option v-for="option in languageOptions" :key="option.value" :value="option.value">
      {{ option.text }}
    </option>
  </select>
</template>

<script>
import { defineComponent } from 'vue';
import { useUiI18n } from '../../composables/useUiI18n';

export default defineComponent({
  name: 'LanguageSelector',

  props: {
    modelValue: {
      type: String,
      required: false,
      default: 'en'
    },
    options: {
      type: Array,
      default: () => [
        { value: 'en', text: 'EN' },
        { value: 'uk', text: 'UK' }
      ]
    },
    size: {
      type: String,
      default: 'md',
      validator: value => ['sm', 'md', 'lg'].includes(value)
    },
    position: {
      type: String,
      default: 'append',
      validator: value => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    },
    // empty: the translated `languageSelector.label` of the form language
    ariaLabel: {
      type: String,
      default: ''
    }
  },

  emits: ['update:modelValue'],

  setup() {
    return { i18n: useUiI18n() };
  },

  computed: {
    label() {
      return this.ariaLabel || this.i18n.t('languageSelector.label');
    },

    localValue: {
      get() {
        return this.modelValue;
      },
      set(value) {
        this.$emit('update:modelValue', value);
      }
    },

    languageOptions() {
      return this.options.map(opt => {
        if (typeof opt === 'string') {
          return { value: opt, text: opt.toUpperCase() };
        }

        return opt;
      });
    },

    selectorClass() {
      return `efi-language-selector-${this.size} efi-language-selector-${this.position}`;
    }
  }
});
</script>
