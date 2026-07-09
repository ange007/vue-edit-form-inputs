<template>
  <fieldset class="multilang-section">
    <legend v-if="inputLabel" class="multilang-section__legend">{{ inputLabel }}</legend>
    <!-- Language selector -->
    <div class="multilang-selector">
      <component
        :is="languageSelectorAdapter"
        :languages="languages"
        :current-language="currentLanguage"
        :language-labels="languageLabels"
        @change="onLanguageChange"
      />
    </div>

    <!-- Inputs for current language -->
    <div class="multilang-content">
      <edit-form-inputs
        v-if="hasNestedInputs"
        :model-value="getLanguageData(currentLanguage)"
        :schema="nestedInputs"
        :options="inputOptions"
        :all-form-data="allFormData"
        :deep-level="deepLevel + 1"
        :request-params="requestParams"
        :validation-observer="validationObserver"
        :ui-adapter="uiAdapter"
        @update:modelValue="(data) => onLanguageDataUpdate(currentLanguage, data)"
        @update:value="(data) => onLanguageDataUpdate(currentLanguage, data)"
        @update:data="(data) => onLanguageDataUpdate(currentLanguage, data)"
      />
    </div>
  </fieldset>
</template>

<script>
import { createLoggerFromOptions } from '../../../utils/Logger';
import { getEFITexts } from '../../../utils/localeTexts';
import _ from 'lodash';

const POSSIBLE_LANGS = ['en', 'uk', 'de', 'fr', 'es', 'it', 'pl'];

/**
 * Extract language-keyed data from various input formats:
 * 1. Wrapped:       { mls_key: { en: { field: 'v' } } }   → { en: { field: 'v' } }
 * 2. Lang-keys:     { en: { field: 'v' }, uk: {...} }      → same (already internal)
 * 3. Flat multilang:{ field: { en: 'v', uk: 'v' } }       → { en: { field: 'v' }, uk: {...} }
 */
function extractLangData(data, key) {
  if (!data || typeof data !== 'object') {
return {};
}

  // 1. Wrapped under own key
  if (key && data[key] && typeof data[key] === 'object') {
    return { ...data[key] };
  }

  const dataKeys = Object.keys(data);

  if (dataKeys.length === 0) {
return {};
}

  // 2. Already in lang-keyed internal format
  if (dataKeys.some(k => POSSIBLE_LANGS.includes(k))) {
    return { ...data };
  }

  // 3. Flat multilang: { field: { en: 'v', uk: 'v' } }
  const isFlatMultiLang = dataKeys.every(k => {
    const v = data[k];

    return v && typeof v === 'object' && !Array.isArray(v) &&
      Object.keys(v).some(lk => POSSIBLE_LANGS.includes(lk));
  });

  if (isFlatMultiLang) {
    const converted = {};

    for (const [field, langData] of Object.entries(data)) {
      if (langData && typeof langData === 'object') {
        for (const [lang, value] of Object.entries(langData)) {
          if (!converted[lang]) {
converted[lang] = {};
}

          converted[lang][field] = value;
        }
      }
    }

    return converted;
  }

  return {};
}

export default {
  name: 'MultiLangSection',

  components: {
    EditFormInputs: () => import('../../EditFormInputs.vue')
  },

  props: {
    modelValue: {
      type: [Array, Object],
      default: null
    },
    value: {
      type: [Array, Object],
      default: () => ({})
    },
    input: {
      type: Object,
      required: true
    },
    allFormData: {
      type: Object,
      default: () => ({})
    },
    deepLevel: {
      type: Number,
      default: 0
    },
    index: {
      type: Number,
      default: 0
    },
    options: {
      type: Object,
      default: () => ({})
    },
    requestParams: {
      type: Object,
      default: () => ({})
    },
    validationObserver: {
      type: Object,
      default: null
    },
    uiAdapter: {
      type: [String, Object],
      default: null
    }
  },

  emits: ['update:modelValue', 'update:value', 'update:data', 'input', 'language-changed'],

  data() {
    const rawData = this.modelValue || this.value || {};
    const key = this.input && this.input.getKey ? this.input.getKey() : null;
    const initialData = extractLangData(rawData, key);

    return {
      logger: createLoggerFromOptions({ logging: this.options.logging }),
      currentLanguage: null,
      currentData: initialData
    };
  },

  computed: {
    resolvedAdapter() {
      if (!this.uiAdapter) {
return 'native';
}

      if (typeof this.uiAdapter === 'string') {
return this.uiAdapter;
}

      if (typeof this.uiAdapter === 'object' && this.uiAdapter.name) {
return this.uiAdapter.name;
}

      return 'native';
    },

    isNativeMode() {
      return this.uiAdapter === 'native' || !this.uiAdapter;
    },

    getInputOption() {
      return (key, defaultValue) => {
        if (this.input && this.input.getOption && typeof this.input.getOption === 'function') {
          return this.input.getOption(key, defaultValue);
        }

        return this.options[key] !== undefined ? this.options[key] : defaultValue;
      };
    },

    inputLabel() {
      if (this.input && this.input.getLabel && typeof this.input.getLabel === 'function') {
        return this.input.getLabel();
      }

      return this.input.label || '';
    },

    isDisabled() {
      if (this.input && this.input.isDisabled && typeof this.input.isDisabled === 'function') {
        return this.input.isDisabled();
      }

      return this.input.disabled || false;
    },

    hasErrors() {
      if (this.input && this.input.hasErrors && typeof this.input.hasErrors === 'function') {
        return this.input.hasErrors();
      }

      return false;
    },

    languages() {
      if (this.options && Array.isArray(this.options.langList) && this.options.langList.length > 0) {
        return this.options.langList;
      }

      if (this.input && typeof this.input.getOption === 'function') {
        const fromGetOption = this.input.getOption('languages');

        if (fromGetOption) {
return fromGetOption;
}
      }

      if (this.input && Array.isArray(this.input.languages)) {
        return this.input.languages;
      }

      return ['en', 'uk'];
    },

    defaultLanguage() {
      if (this.input && typeof this.input.getOption === 'function') {
        return this.input.getOption('defaultLanguage', this.languages[0] || 'en');
      }

      if (this.input && this.input.defaultLanguage) {
        return this.input.defaultLanguage;
      }

      return this.languages[0] || 'en';
    },

    languageLabels() {
      const defaultLabels = {
        en: 'English',
        uk: 'Українська',
        de: 'Deutsch',
        fr: 'Français',
        es: 'Español',
        it: 'Italiano',
        pl: 'Polski'
      };

      const customLabels = this.input.getOption ? this.input.getOption('languageLabels', {}) : {};

      return { ...defaultLabels, ...customLabels };
    },

    nestedInputs() {
      const schema = this.input.toObject ? this.input.toObject() : this.input;

      return schema.inputs || [];
    },

    hasNestedInputs() {
      return Array.isArray(this.nestedInputs) && this.nestedInputs.length > 0;
    },

    inputOptions() {
      return {
        isFlatten: this.options.isFlatten,
        ...this.options
      };
    },

    languageSelectorAdapter() {
      let adapterName = this.resolvedAdapter || 'native';

      const adapterMap = {
        'bootstrap': 'bootstrap-vue-2',
        'bootstrapVue2': 'bootstrap-vue-2',
        'bootstrap-vue': 'bootstrap-vue-2',
        'bootstrapVue3': 'bootstrap-vue-next',
        'bootstrap-vue-3': 'bootstrap-vue-next',
        'vuetify': 'vuetify-2',
        'vuetify2': 'vuetify-2',
        'vuetify3': 'vuetify-3'
      };

      if (adapterMap[adapterName]) {
        adapterName = adapterMap[adapterName];
      }

      if (typeof adapterName !== 'string') {
        adapterName = 'native';
      }

      try {
        return () => import(`./adapters/${adapterName}.vue`);
      } catch (error) {
        return () => import(`./adapters/native.vue`);
      }
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        this._syncFromParent(newValue);
      },
      deep: true
    },

    value: {
      handler(newValue) {
        this._syncFromParent(newValue);
      },
      deep: true
    },

    languages: {
      handler(newLangs) {
        if (newLangs && newLangs.length > 0 && !newLangs.includes(this.currentLanguage)) {
          this.currentLanguage = newLangs[0];
        }
      },
      immediate: true
    },

    resolvedAdapter() {
      // adapter changed — language selector will re-render via computed
    }
  },

  mounted() {
    // Initialize language
    if (!this.currentLanguage) {
      this.currentLanguage = this.defaultLanguage;
    }

    // Initialize data for all languages
    this.languages.forEach(lang => {
      if (!this.currentData[lang]) {
        this.$set ? this.$set(this.currentData, lang, {}) : (this.currentData[lang] = {});
      }
    });
  },

  methods: {
    emitStructureUpdate(updatedData) {
      this.$emit('update:modelValue', updatedData);
      this.$emit('update:value', updatedData);
      this.$emit('update:data', updatedData);
      this.$emit('input', updatedData);
    },

    getInitialValue(fallback = {}) {
      if (this.modelValue != null) {
return this.modelValue;
}

      if (this.value != null) {
return this.value;
}

      return fallback;
    },

    getInputsFromInput() {
      if (this.input && this.input.getInputs && typeof this.input.getInputs === 'function') {
        return this.input.getInputs();
      }

      return this.input.inputs || [];
    },

    getSchemaFromInput() {
      if (this.input && this.input.toObject && typeof this.input.toObject === 'function') {
        return this.input.toObject();
      }

      return this.input.schema || this.input;
    },

    flattenData(data, prefix, sourceData = null) {
      if (!data || typeof data !== 'object') {
return {};
}

      const checkData = sourceData || this.currentData || this.modelValue;
      const flattenedData = {};
      const useClearKey = this.options.useClearKey === true;

      Object.keys(data).forEach(key => {
        const finalKey = useClearKey ? key : `${prefix}.${key}`;

        if (useClearKey && checkData && Object.prototype.hasOwnProperty.call(checkData, finalKey)) {
          this.logger.warn(`Duplicate key "${finalKey}" — new value will overwrite previous.`);
        }

        flattenedData[finalKey] = data[key];
      });

      return flattenedData;
    },

    unflattenData(prefix, sourceData = null) {
      const data = sourceData || this.currentData || this.modelValue;

      if (!data || typeof data !== 'object') {
return {};
}

      const useClearKey = this.options.useClearKey === true;
      const unflattenedData = {};

      if (useClearKey) {
        Object.keys(data).forEach(key => {
          if (!key.includes('.')) {
unflattenedData[key] = data[key];
}
        });
      } else {
        const prefixDot = `${prefix}.`;

        Object.keys(data).forEach(key => {
          if (key.startsWith(prefixDot)) {
            unflattenedData[key.substring(prefixDot.length)] = data[key];
          }
        });
      }

      return unflattenedData;
    },

    updateRequestParams(newParams) {
      // eslint-disable-next-line vue/no-mutating-props
      this.requestParams = { ...this.requestParams, ...newParams };
      this.$emit('update:requestParams', this.requestParams);
    },

    t(section, key, fallback) {
      const locale = this.options?.locale || 'en';
      const texts = getEFITexts(locale);

      return texts[section]?.[key] ?? fallback ?? key;
    },

    log(level, message, ...args) {
      this.logger.log(level, this.$options.name || 'Structure', message, ...args);
    },

    /**
     * Extract own slice from parent data.
     * Parent passes full form data; we only care about data under our key.
     */
    _syncFromParent(newValue) {
      if (!newValue || typeof newValue !== 'object') {
return;
}

      const key = this.input && this.input.getKey ? this.input.getKey() : null;
      const extracted = extractLangData(newValue, key);

      if (Object.keys(extracted).length > 0 && !_.isEqual(extracted, this.currentData)) {
        this.currentData = { ...extracted };
      }
    },

    getLanguageData(lang) {
      if (!this.currentData || typeof this.currentData !== 'object') {
        return {};
      }

      return this.currentData[lang] || {};
    },

    onLanguageChange(lang) {
      const previousLanguage = this.currentLanguage;

      this.currentLanguage = lang;

      this.$emit('language-changed', {
        language: lang,
        previousLanguage
      });
    },

    onLanguageDataUpdate(lang, data) {
      // Deep merge to preserve other languages' data
      const existingLangData = this.currentData[lang] || {};
      const mergedLangData = _.merge({}, existingLangData, data);

      if (this.$set) {
        this.$set(this.currentData, lang, mergedLangData);
      } else {
        this.currentData = {
          ...this.currentData,
          [lang]: mergedLangData
        };
      }

      this.emitUpdate();
    },

    emitUpdate() {
      const updatedData = { ...this.currentData };
      const key = this.input && this.input.getKey ? this.input.getKey() : null;

      if (key) {
        // Emit wrapped: { mls_key: { en: { field: '...' }, uk: { ... } } }
        this.emitStructureUpdate({ [key]: updatedData });
      } else {
        // No key — convert { en: { field: 'v' } } → { field: { en: 'v', uk: 'v' } }
        const flatData = {};

        for (const [lang, langData] of Object.entries(updatedData)) {
          if (langData && typeof langData === 'object') {
            for (const [field, value] of Object.entries(langData)) {
              if (!flatData[field]) {
flatData[field] = {};
}

              flatData[field][lang] = value;
            }
          }
        }

        this.emitStructureUpdate(flatData);
      }
    }
  }
};
</script>

<style scoped>
.multilang-section {
  width: 100%;
  margin: 1rem 0;
  padding: 1rem 1.25rem 1.25rem;
  border: 1px solid #dee2e6;
  border-radius: 0.5rem;
  background: #fafafa;
}

.multilang-section__legend {
  width: auto;
  padding: 0 0.5rem;
  margin-bottom: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: #495057;
}

.multilang-selector {
  margin-bottom: 1rem;
}

.multilang-content {
  width: 100%;
}
</style>
