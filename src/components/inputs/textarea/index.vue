<template>
  <div>
    <div v-if="multiLang">
      <language-selector
        v-if="languageSelectorPosition === 'top' && currentLang"
        v-model="currentLang"
        :options="languageOptions"
        :position="languageSelectorPosition"
        size="sm"
        :class="sc('efi-mb-2')"
      />

      <div
        v-if="languageSelectorPosition === 'append' || languageSelectorPosition === 'prepend'"
        :class="sc('efi-input-group')"
      >
        <div v-if="languageSelectorPosition === 'prepend' && currentLang" :class="sc('efi-input-group__prepend')">
          <language-selector
            v-model="currentLang"
            :options="languageOptions"
            :position="languageSelectorPosition"
            size="sm"
          />
        </div>

        <component
          :is="adapterComponent"
          v-if="adapterComponent"
          :id="inputId"
          :aria-describedby="ariaDescribedby"
          :model-value="translatedValue"
          v-bind="$attrs"
          @update:modelValue="handleMultiLangInput"
          @change="handleMultiLangChange"
        />
        <textarea
          v-else
          :id="inputId"
          :aria-describedby="ariaDescribedby"
          :value="translatedValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :required="required"
          :rows="rows"
          :class="sc('efi-control')"
          @input="val => handleMultiLangInput(val)"
          @change="val => handleMultiLangChange(val)"
        ></textarea>

        <div v-if="languageSelectorPosition === 'append' && currentLang" :class="sc('efi-input-group__append')">
          <language-selector
            v-model="currentLang"
            :options="languageOptions"
            :position="languageSelectorPosition"
            size="sm"
          />
        </div>
      </div>

      <template v-else>
        <component
          :is="adapterComponent"
          v-if="adapterComponent"
          :id="inputId"
          :aria-describedby="ariaDescribedby"
          :model-value="translatedValue"
          v-bind="$attrs"
          @update:modelValue="handleMultiLangInput"
          @change="handleMultiLangChange"
        />
        <textarea
          v-else
          :id="inputId"
          :aria-describedby="ariaDescribedby"
          :value="translatedValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :required="required"
          :rows="rows"
          :class="sc('efi-control')"
          @input="val => handleMultiLangInput(val)"
          @change="val => handleMultiLangChange(val)"
        ></textarea>
      </template>

      <language-selector
        v-if="languageSelectorPosition === 'bottom' && currentLang"
        v-model="currentLang"
        :options="languageOptions"
        :position="languageSelectorPosition"
        size="sm"
        :class="sc('efi-mt-2')"
      />
    </div>

    <template v-else>
      <component
        :is="adapterComponent"
        v-if="adapterComponent"
        :id="inputId"
        :aria-describedby="ariaDescribedby"
        :model-value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :rows="rows"
        :error-message="errorMessage"
        v-bind="$attrs"
        @update:modelValue="handleInput"
        @change="handleChange"
      />
      <textarea
        v-else
        :id="inputId"
        :aria-describedby="ariaDescribedby"
        :value="multiLang ? translatedValue : modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :rows="rows"
        @input="val => (multiLang ? handleMultiLangInput(val) : handleInput(val))"
        @change="val => (multiLang ? handleMultiLangChange(val) : handleChange(val))"
      ></textarea>
    </template>
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent, type PropType } from 'vue';
import NativeTextareaInput from './adapters/native.vue';
import LanguageSelector from '../../common/LanguageSelector.vue';
import { useMultiLang } from '../../../composables/useMultiLang';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';

export default defineComponent({
  components: {
    NativeTextareaInput,
    LanguageSelector
  },
  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  props: {
    ...baseInputProps,

    rows: { type: Number, default: 3 },
    maxRows: { type: Number, default: undefined },
    noResize: { type: Boolean, default: false },
    autoGrow: { type: Boolean, default: false },
    maxLength: { type: Number, default: undefined },
    showCounter: { type: Boolean, default: false },
    multiLang: { type: Boolean, default: false },
    currentLanguage: { type: String, default: 'en' },
    availableLanguages: {
      type: Array as PropType<string[]>,
      default: () => ['en', 'uk']
    },
    languageSelectorPosition: {
      type: String as PropType<'prepend' | 'append' | 'top' | 'bottom' | 'none'>,
      default: 'top',
      validator: (value: string) => ['prepend', 'append', 'top', 'bottom', 'none'].includes(value)
    }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error', 'update:currentLanguage'],

  data() {
    const multiLangComposable = this.multiLang
      ? useMultiLang({
          modelValue: this.modelValue,
          multiLang: this.multiLang,
          currentLanguage: this.currentLanguage,
          availableLanguages: this.availableLanguages
        })
      : null;

    return {
      inputId: this.id || generateInputId(),
      multiLangComposable,
      internalLang: this.currentLanguage || 'en'
    };
  },

  computed: {
    currentLang: {
      get() {
        return this.internalLang || this.currentLanguage;
      },
      set(value) {
        this.internalLang = value;
        this.$emit('update:currentLanguage', value);
      }
    },

    translatedValue() {
      if (this.multiLang && typeof this.modelValue === 'object' && this.modelValue !== null) {
        const lang = this.internalLang || this.currentLanguage || 'en';
        const result = this.modelValue[lang] !== undefined ? String(this.modelValue[lang]) : '';

        return result;
      }

      return this.multiLangComposable?.translatedValue?.value || '';
    },

    languageOptions() {
      return this.multiLangComposable?.languageOptions.value;
    },

    adapterComponent() {
      return resolveAdapterComponent('textarea', this.adapter, NativeTextareaInput);
    }
  },

  watch: {
    currentLanguage: {
      handler(newLang) {
        if (newLang && newLang !== this.internalLang) {
          this.internalLang = newLang;
          this.$nextTick(() => {
            this.$forceUpdate();
          });
        }
      },
      immediate: true
    },
    internalLang(newLang, oldLang) {
      if (newLang !== oldLang) {
        this.$nextTick(() => {
          this.$forceUpdate();
        });
      }
    },
    modelValue: {
      handler() {
        this.$forceUpdate();
      },
      deep: true
    }
  },

  methods: {
    handleInput(value) {
      if (value && typeof value === 'object' && 'target' in value && value.target) {
        value = value.target.value;
      }

      this.$emit('update:modelValue', value);
    },

    handleMultiLangInput(value) {
      if (value && typeof value === 'object' && 'target' in value && value.target) {
        value = value.target.value;
      }

      if (!this.multiLang) {
        this.$emit('update:modelValue', value);

        return;
      }

      const currentModelValue = this.modelValue;
      const multiLangValue =
        typeof currentModelValue === 'object' && currentModelValue !== null ? { ...currentModelValue } : {};

      const lang = this.internalLang || this.currentLanguage || 'en';

      multiLangValue[lang] = value;

      this.$emit('update:modelValue', multiLangValue);
    },

    handleChange(value) {
      if (this.multiLang) {
        this.handleMultiLangInput(value);
      } else {
        this.$emit('change', value);
      }
    },

    handleMultiLangChange(value) {
      if (this.multiLang) {
        this.handleMultiLangInput(value);
      } else {
        this.$emit('change', value);
      }
    }
  }
});
</script>
