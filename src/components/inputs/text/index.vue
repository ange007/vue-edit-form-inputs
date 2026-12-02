<!-- eslint-disable vue/valid-v-slot -->
<template>
  <div :class="{ 'efi-password-group': isPassword && !revealInAdapter }">
    <!-- The adapter handles multiLang internally if enabled. A password field is the adapter plus a reveal
         button, spaced from it and aligned to its top. -->
    <component
      :is="adapterComponent"
      :id="inputId"
      :aria-describedby="ariaDescribedby"
      :model-value="adapterModelValue"
      :type="inputType"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :min-length="minLength"
      :max-length="maxLength"
      :pattern="pattern"
      :inputmode="inputmode"
      :autocomplete="effectiveAutocomplete"
      :trim="trim"
      :mask="mask"
      :error-message="errorMessage"
      :error-id="errorId"
      v-bind="revealProps"
      :multi-lang="multiLang"
      :current-language="currentLanguage"
      :available-languages="availableLanguages"
      :language-selector-position="languageSelectorPosition"
      @update:modelValue="handleInput"
      @change="handleChange"
      @update:currentLanguage="$emit('update:currentLanguage', $event)"
      @toggle-reveal="togglePasswordVisibility"
    />
    <!-- An adapter without its own in-field reveal gets this button next to it. Disabled with the field; a
         readonly password can still be revealed (reading it changes nothing). -->
    <button
      v-if="isPassword && !revealInAdapter"
      type="button"
      class="efi-password-reveal"
      :class="sc('efi-btn efi-btn--sm efi-btn--outline-secondary')"
      :aria-label="revealButtonLabel"
      :aria-controls="inputId"
      :title="revealButtonLabel"
      :disabled="disabled"
      @click="togglePasswordVisibility"
    >
      <reveal-icon :revealed="showPassword" />
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { useShellClasses } from '../../../composables/useShellClasses';
import { useUiI18n } from '../../../composables/useUiI18n';
import NativeAdapter from './adapters/native.vue';
import RevealIcon from './RevealIcon.vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { DEFAULT_LANGUAGES } from '../../../utils/defaultLanguages';
import { readLanguageValue, writeLanguageValue } from '../../../utils/form/inputValue';

export default defineComponent({
  name: 'TextInput',

  components: {
    RevealIcon,
    NativeAdapter
  },

  setup() {
    const { sc } = useShellClasses();

    return { sc, i18n: useUiI18n() };
  },

  props: {
    ...baseInputProps,
    type: {
      type: String,
      default: 'text',
      validator: (value: string) =>
        ['text', 'email', 'password', 'tel', 'url', 'search', 'number', 'hidden'].includes(value)
    },
    minLength: {
      type: Number,
      default: undefined
    },
    maxLength: {
      type: Number,
      default: undefined
    },
    pattern: {
      type: String,
      default: undefined
    },
    autocomplete: {
      type: String,
      default: undefined
    },
    mask: {
      type: String,
      default: undefined
    },
    trim: {
      type: Boolean,
      default: false
    },
    // Id of the rendered error text, passed by EditFormInputs; empty falls back to `${id}_error`
    // in the native adapter.
    errorId: {
      type: String,
      default: ''
    },
    multiLang: {
      type: Boolean,
      default: false
    },
    currentLanguage: {
      type: String,
      default: 'en'
    },
    availableLanguages: {
      type: Array,
      default: () => [...DEFAULT_LANGUAGES]
    },
    languageSelectorPosition: {
      type: String as PropType<'prepend' | 'append' | 'top' | 'bottom'>,
      default: 'append',
      validator: (value: string) => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error', 'update:currentLanguage'],

  data() {
    return {
      showPassword: false,
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    adapterComponent(): unknown {
      return resolveAdapterComponent('text', this.adapter, NativeAdapter);
    },

    // The native adapter keeps its own per-language state and language selector, so it gets the whole
    // multilang value. Every other adapter (bootstrap3, vuetify3, tailwind) is a plain single-value control:
    // it gets the string of the current language and what it emits is written back into that key only.
    adapterHandlesLanguages(): boolean {
      return this.adapterComponent === NativeAdapter;
    },

    adapterModelValue(): unknown {
      if (this.multiLang && !this.adapterHandlesLanguages) {
        return readLanguageValue(this.modelValue, this.currentLanguage || 'en');
      }

      return this.modelValue;
    },

    inputmode(): string | undefined {
      return this.type === 'tel' ? 'tel' : undefined;
    },

    // Explicit autocomplete prop wins; type="password" falls back to "new-password"
    // (so browser password managers don't fill in a stored password).
    effectiveAutocomplete(): string | undefined {
      if (this.type === 'password') {
        return this.autocomplete || 'new-password';
      }

      return this.autocomplete;
    },

    inputType(): string {
      if (this.type === 'password') {
        return this.showPassword ? 'text' : 'password';
      }

      return this.type;
    },

    isPassword(): boolean {
      return this.type === 'password';
    },

    // Every adapter of the package draws the reveal button inside the field (an input group, the append slot, ...).
    // The native one cannot while it draws the language selector of a multilang field.
    revealInAdapter(): boolean {
      return this.isPassword && !(this.multiLang && this.adapterHandlesLanguages);
    },

    revealProps(): Record<string, unknown> {
      return this.revealInAdapter
        ? { revealable: true, revealed: this.showPassword, revealLabel: this.revealButtonLabel }
        : {};
    },

    revealButtonLabel(): string {
      return this.i18n.t(this.showPassword ? 'text.hidePassword' : 'text.showPassword');
    }
  },

  methods: {
    togglePasswordVisibility(): void {
      this.showPassword = !this.showPassword;
    },

    normalizeValue(value: string | Record<string, string>): string | Record<string, string> {
      if (this.trim && typeof value === 'string') {
        value = value.trim();
      }

      if (this.mask && typeof value === 'string' && value !== '') {
        value = this.formatMask(value);
      }

      return value;
    },

    // A string from a single-value adapter on a multilang field goes into the current language's key only.
    toLanguageValue(value: string | Record<string, string>): string | Record<string, string> {
      if (this.multiLang && !this.adapterHandlesLanguages && (typeof value === 'string' || typeof value === 'number')) {
        return writeLanguageValue(this.modelValue, this.currentLanguage || 'en', value) as Record<string, string>;
      }

      return value;
    },

    handleInput(value: string | Record<string, string>): void {
      this.$emit('update:modelValue', this.toLanguageValue(this.normalizeValue(value)));
    },

    handleChange(value: string | Record<string, string>): void {
      this.$emit('change', this.toLanguageValue(this.normalizeValue(value)));
    },

    formatMask(value: string): string {
      const raw = value.replace(/\D/g, '');
      let result = '';
      let ri = 0;

      for (let i = 0; i < this.mask.length && ri < raw.length; i++) {
        const c = this.mask[i];

        if (c === '9') {
          result += raw[ri++];
        } else {
          result += c;
        }
      }

      return result;
    }
  }
});
</script>

<style scoped>
.efi-password-group {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

.efi-password-group > :first-child {
  flex: 1 1 auto;
  min-width: 0;
}

.efi-password-reveal {
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>
