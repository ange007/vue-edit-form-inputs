<template>
  <div>
    <!-- Multi-language wrapper -->
    <div v-if="multiLang">
      <!-- Language selector at top (default for textarea) -->
      <language-selector
        v-if="languageSelectorPosition === 'top' && currentLang"
        v-model="currentLang"
        :options="languageOptions"
        :position="languageSelectorPosition"
        size="sm"
        class="mb-2"
      />

      <!-- Textarea with input-group for append/prepend -->
      <div v-if="languageSelectorPosition === 'append' || languageSelectorPosition === 'prepend'" class="input-group">
        <!-- Prepend selector -->
        <div v-if="languageSelectorPosition === 'prepend' && currentLang" class="input-group-prepend">
          <language-selector
            v-model="currentLang"
            :options="languageOptions"
            :position="languageSelectorPosition"
            size="sm"
          />
        </div>

        <!-- Textarea field -->
        <component
          :is="adapterComponent"
          v-if="adapterComponent"
          :id="inputId"
          :model-value="translatedValue"
          v-bind="$attrs"
          @update:modelValue="handleMultiLangInput"
          @input="handleMultiLangInput"
          @change="handleMultiLangChange"
        />
        <textarea
          :id="inputId"
          :value="translatedValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :required="required"
          :rows="rows"
          class="form-control"
          @input="val => handleMultiLangInput(val)"
          @change="val => handleMultiLangChange(val)"
        ></textarea>

        <!-- Append selector -->
        <div v-if="languageSelectorPosition === 'append' && currentLang" class="input-group-append">
          <language-selector
            v-model="currentLang"
            :options="languageOptions"
            :position="languageSelectorPosition"
            size="sm"
          />
        </div>
      </div>

      <!-- Textarea without input-group for top/bottom -->
      <template v-else>
        <component
          :is="adapterComponent"
          v-if="adapterComponent"
          :id="inputId"
          :model-value="translatedValue"
          v-bind="$attrs"
          @update:modelValue="handleMultiLangInput"
          @input="handleMultiLangInput"
          @change="handleMultiLangChange"
        />
        <textarea
          v-else
          :id="inputId"
          :value="translatedValue"
          :placeholder="placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :required="required"
          :rows="rows"
          class="form-control"
          @input="val => handleMultiLangInput(val)"
          @change="val => handleMultiLangChange(val)"
        ></textarea>
      </template>

      <!-- Language selector at bottom -->
      <language-selector
        v-if="languageSelectorPosition === 'bottom' && currentLang"
        v-model="currentLang"
        :options="languageOptions"
        :position="languageSelectorPosition"
        size="sm"
        class="mt-2"
      />
    </div>

    <!-- Single language -->
    <template v-else>
      <!-- Use adapter if available, otherwise use native HTML textarea -->
      <component
        :is="adapterComponent"
        v-if="adapterComponent"
        :id="inputId"
        :model-value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :rows="rows"
        :error-message="errorMessage"
        v-bind="$attrs"
        @update:modelValue="handleInput"
        @input="handleInput"
        @change="handleChange"
      />
      <!-- Fallback to native HTML textarea -->
      <textarea
        v-else
        :id="inputId"
        :value="multiLang ? translatedValue : modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :rows="rows"
        @input="val => multiLang ? handleMultiLangInput(val) : handleInput(val)"
        @change="val => multiLang ? handleMultiLangChange(val) : handleChange(val)"
      ></textarea>
    </template>
  </div>
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent, type PropType } from 'vue';
import NativeTextareaInput from './adapters/native.vue';
import BootstrapTextareaInput from './adapters/bootstrap-vue.vue';
import VuetifyTextareaInput from './adapters/vuetify.vue';
import TailwindTextareaInput from './adapters/tailwind.vue';
import LanguageSelector from '../../common/LanguageSelector.vue';
import { useMultiLang } from '../../../composables/useMultiLang';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3TextareaInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3TextareaInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

export default defineComponent({

  components: {
    NativeTextareaInput,
    BootstrapTextareaInput,
    Bootstrap3TextareaInput,
    VuetifyTextareaInput,
    Vuetify3TextareaInput,
    TailwindTextareaInput,
    LanguageSelector
  },

  props: {
    ...baseInputProps,

    // TextareaInput-specific props:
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
      internalLang: this.currentLanguage || 'en',
      availableAdapters: {
        native: NativeTextareaInput,
        bootstrap: BootstrapTextareaInput,
        bootstrap3: Bootstrap3TextareaInput,
        vuetify: VuetifyTextareaInput,
        vuetify3: Vuetify3TextareaInput,
        tailwind: TailwindTextareaInput
      }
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
      // For multiLang - get the value for the current language directly
      if (this.multiLang && typeof this.modelValue === 'object' && this.modelValue !== null) {
        const lang = this.internalLang || this.currentLanguage || 'en';
        const result = this.modelValue[lang] !== undefined ? String(this.modelValue[lang]) : '';

        console.log('[TextareaInput] translatedValue getter - lang:', lang, 'modelValue:', this.modelValue, 'result:', result);

        return result;
      }

      return this.multiLangComposable?.translatedValue?.value || '';
    },

    languageOptions() {
      return this.multiLangComposable?.languageOptions.value;
    },

    adapterComponent() {
      // Inherited from BaseInputMixin; override here if custom logic is needed
      const adapters = this.availableAdapters;

      return adapters[this.adapter] || null;
    }

    // inputId is inherited from BaseInputMixin
  },

  watch: {
    currentLanguage: {
      handler(newLang) {
        if (newLang && newLang !== this.internalLang) {
          console.log('[TextareaInput] currentLanguage prop changed:', this.internalLang, '->', newLang);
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
        console.log('[TextareaInput] internalLang changed:', oldLang, '->', newLang, 'translatedValue:', this.translatedValue);
        this.$nextTick(() => {
          this.$forceUpdate();
        });
      }
    },
    modelValue: {
      handler(newValue) {
        console.log('[TextareaInput] modelValue changed:', newValue);
        this.$forceUpdate();
      },
      deep: true
    }
  },

  methods: {
    handleInput(value) {
      // Extract value from event if needed
      if (value && typeof value === 'object' && 'target' in value && value.target) {
        value = value.target.value;
      }

      this.$emit('update:modelValue', value);
    },

    handleMultiLangInput(value) {
      // Extract value from event if needed
      if (value && typeof value === 'object' && 'target' in value && value.target) {
        value = value.target.value;
      }

      if (!this.multiLang) {
        this.$emit('update:modelValue', value);

        return;
      }

      // For multiLang - build an object with all languages
      const currentModelValue = this.modelValue;
      const multiLangValue =
        (typeof currentModelValue === 'object' && currentModelValue !== null)
          ? { ...currentModelValue }
          : {};

      // Update the value for the current language
      const lang = this.internalLang || this.currentLanguage || 'en';

      multiLangValue[lang] = value;

      console.log('[TextareaInput] Saving value:', value, 'for lang:', lang, 'result:', multiLangValue);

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
