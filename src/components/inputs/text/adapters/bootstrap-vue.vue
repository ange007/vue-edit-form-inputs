<!-- Bootstrap-Vue adapter for Text Input -->
<!-- Handles multiLang internally using Bootstrap's input-group -->
<template>
  <div v-if="multiLang">
    <!-- Language selector at top -->
    <language-selector
      v-if="languageSelectorPosition === 'top' && currentLang"
      :model-value="currentLang"
      :options="languageOptions"
      class="mb-2"
      @input="currentLang = $event"
    />

    <!-- Input WITHOUT any selector (when global form-level selector handles language switching) -->
    <b-form-input
      v-if="languageSelectorPosition === 'none'"
      :id="id"
      :type="type"
      :value="translatedValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :minlength="minLength"
      :maxlength="maxLength"
      :pattern="pattern"
      :autocomplete="autocomplete"
      :state="errorMessage ? false : null"
      @input="val => handleMultiLangInput(val)"
      @change="val => handleChange(val)"
    />

    <!-- Input with Bootstrap input-group for append/prepend -->
    <b-input-group
      v-else-if="languageSelectorPosition === 'append' || languageSelectorPosition === 'prepend'"
      size="md"
    >
      <!-- Prepend selector -->
      <template
        v-if="languageSelectorPosition === 'prepend' && currentLang"
        #prepend
      >
        <language-selector
          :model-value="currentLang"
          :options="languageOptions"
          @input="currentLang = $event"
        />
      </template>

      <!-- Input field -->
      <b-form-input
        :id="id"
        :type="type"
        :value="translatedValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :minlength="minLength"
        :maxlength="maxLength"
        :pattern="pattern"
        :autocomplete="autocomplete"
        :state="errorMessage ? false : null"
        @input="val => handleMultiLangInput(val)"
        @change="val => handleChange(val)"
      />

      <!-- Append selector -->
      <template
        v-if="languageSelectorPosition === 'append' && currentLang"
        #append
      >
        <language-selector
          :model-value="currentLang"
          :options="languageOptions"
          @input="currentLang = $event"
        />
      </template>
    </b-input-group>

    <!-- Input without input-group for top/bottom -->
    <b-form-input
      v-else
      :id="id"
      :type="type"
      :value="translatedValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      :minlength="minLength"
      :maxlength="maxLength"
      :pattern="pattern"
      :autocomplete="autocomplete"
      :state="errorMessage ? false : null"
      @input="val => handleMultiLangInput(val)"
      @change="val => handleChange(val)"
    />

    <!-- Language selector at bottom -->
    <language-selector
      v-if="languageSelectorPosition === 'bottom' && currentLang"
      v-model="currentLang"
      :options="languageOptions"
      class="mt-2"
    />
  </div>

  <!-- Single language -->
  <b-form-input
    v-else
    :id="id"
    :type="type"
    :value="safeValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :minlength="minLength"
    :maxlength="maxLength"
    :pattern="pattern"
    :autocomplete="autocomplete"
    :state="errorMessage ? false : null"
    @input="val => handleInput(val)"
    @change="val => handleChange(val)"
  />
</template>

<script lang="ts">
// @ts-nocheck — bare global tags (<b-form-input> etc.) resolve correctly at runtime against
// whatever bootstrap-vue major version the HOST registers, but vue-tsc's GlobalComponents
// ambient-augmentation is program-wide: once bootstrap-vue-next's types are loaded anywhere
// (via the sibling bootstrap-vue3.vue adapter), it retypes these bare tags against its OWN
// (incompatible) v3 prop shapes, even though this file targets bootstrap-vue v2. Not a real
// bug — the markup below is correct bootstrap-vue v2 usage.
import { defineComponent, type PropType } from 'vue';
import LanguageSelector from '../../../common/LanguageSelector.vue';
import { useMultiLang } from '../../../../composables/useMultiLang';

type LanguageOption = {
  value: string;
  text: string;
};

export default defineComponent({
  name: 'BootstrapTextInput',

  components: {
    LanguageSelector
  },

  props: {
    id: {
      type: String,
      default: ''
    },
    modelValue: {
      type: [String, Object, Array] as PropType<string | Record<string, string> | any[]>,
      default: ''
    },
    type: {
      type: String,
      default: 'text',
      validator: (value: string) => ['text', 'email', 'password', 'tel', 'url', 'search', 'number'].includes(value)
    },
    placeholder: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    readonly: {
      type: Boolean,
      default: false
    },
    required: {
      type: Boolean,
      default: false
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
    errorMessage: {
      type: String,
      default: ''
    },
    // MultiLang props
    multiLang: {
      type: Boolean,
      default: false
    },
    currentLanguage: {
      type: String,
      default: 'en'
    },
    availableLanguages: {
      type: Array as PropType<string[]>,
      default: () => ['en', 'uk']
    },
    languageSelectorPosition: {
      type: String as PropType<'prepend' | 'append' | 'top' | 'bottom' | 'none'>,
      default: 'append',
      validator: (value: string) => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'update:currentLanguage'],

  setup(props, { emit }) {
    // multiLang composable — pass getters for reactive prop tracking
    const multiLangComposable = props.multiLang
      ? useMultiLang({
          modelValue: () => props.modelValue,
          multiLang: props.multiLang,
          currentLanguage: () => props.currentLanguage,
          availableLanguages: props.availableLanguages,
          languageSelectorPosition: props.languageSelectorPosition
        })
      : null;

    return {
      multiLangComposable
    };
  },

  data(): {
    internalLang: string;
  } {
    return {
      internalLang: this.currentLanguage || 'en'
    };
  },

  computed: {
    currentLang: {
      get(): string {
        return this.internalLang;
      },
      set(value: string): void {
        if (value !== this.internalLang) {
          this.internalLang = value;
          this.$emit('update:currentLanguage', value);
          this.$nextTick(() => {
 this.$forceUpdate();
});
        }
      }
    },

    translatedValue(): string {
      if (this.multiLang && typeof this.modelValue === 'object' && this.modelValue !== null && !Array.isArray(this.modelValue)) {
        const value = this.modelValue[this.internalLang];

        return value !== undefined ? String(value) : '';
      }

      if (Array.isArray(this.modelValue)) {
        return this.modelValue.join(', ');
      }

      return typeof this.modelValue === 'string' ? this.modelValue : '';
    },

    safeValue(): string {
      if (Array.isArray(this.modelValue)) {
        return this.modelValue.join(', ');
      }

      if (typeof this.modelValue === 'object' && this.modelValue !== null) {
        return JSON.stringify(this.modelValue);
      }

      return typeof this.modelValue === 'string' ? this.modelValue : String(this.modelValue || '');
    },

    languageOptions(): LanguageOption[] {
      if (this.multiLangComposable?.languageOptions?.value) {
        return this.multiLangComposable.languageOptions.value;
      }

      return this.availableLanguages.map((lang: string) => ({
        value: lang,
        text: lang.toUpperCase()
      }));
    }
  },

  watch: {
    currentLanguage: {
      handler(newLang: string): void {
        if (newLang && newLang !== this.internalLang) {
          this.internalLang = newLang;
          this.$nextTick(() => {
 this.$forceUpdate();
});
        }
      },
      immediate: true
    },
    internalLang: {
      handler(newLang: string, oldLang: string): void {
        if (newLang !== oldLang) {
          this.$nextTick(() => {
 this.$forceUpdate();
});
        }
      }
    },
    // Force recompute translatedValue when modelValue changes externally
    modelValue: {
      handler(): void {
 this.$forceUpdate();
},
      deep: true
    }
  },

  methods: {
    handleInput(value: string): void {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleMultiLangInput(value: string): void {
      if (!this.multiLang) {
        this.handleInput(value);

        return;
      }

      const currentModelValue = this.modelValue;
      const multiLangValue: Record<string, string> =
        (typeof currentModelValue === 'object' && currentModelValue !== null)
          ? { ...currentModelValue }
          : {};

      multiLangValue[this.internalLang] = value;

      this.$emit('update:modelValue', multiLangValue);
      this.$emit('input', multiLangValue);
    },

    handleChange(value: string): void {
      if (this.multiLang) {
        this.handleMultiLangInput(value);
      } else {
        this.$emit('change', value);
      }
    }
  }
});
</script>
