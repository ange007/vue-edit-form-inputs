<template>
  <fieldset class="multilang-section">
    <legend v-if="inputLabel" class="multilang-section__legend">{{ inputLabel }}</legend>
    <p v-if="inputDescription" :class="['multilang-section__description', 'efi-help']">{{ inputDescription }}</p>
    <div class="multilang-selector">
      <component
        :is="languageSelectorAdapter"
        :languages="languages"
        :current-language="currentLanguage"
        :language-labels="languageLabels"
        :tabs="languageTabs"
        :panel-id="panelId"
        :list-label="tabListLabel"
        @change="onLanguageChange"
      />
    </div>

    <div :id="panelId" class="multilang-content" role="tabpanel" :aria-labelledby="tabId(currentLanguage)">
      <p v-if="currentLanguage" class="efi-lang-caption">{{ captionText }}</p>
      <edit-form-inputs
        v-if="hasNestedInputs"
        :model-value="getLanguageData(currentLanguage)"
        :schema="nestedInputs"
        :options="inputOptions"
        :all-form-data="allFormData"
        :deep-level="deepLevel + 1"
        :request-params="requestParams"
        :ui-adapter="uiAdapter"
        @update:modelValue="data => onLanguageDataUpdate(currentLanguage, data)"
        @update:value="data => onLanguageDataUpdate(currentLanguage, data)"
        @update:data="data => onLanguageDataUpdate(currentLanguage, data)"
      />
    </div>
  </fieldset>
</template>

<script>
import { NestedEditFormInputs } from '../../../utils/nestedForm';
import { createLoggerFromOptions } from '../../../utils/Logger';
import { resolveAdapterComponent } from '../../../adapters/components';
import NativeAdapter from './adapters/native.vue';
import { isEqual, merge } from '../../../utils/object';
import { useUiI18n } from '../../../composables/useUiI18n';
import { EFI_LANG_MODE_KEY } from '../../../composables/injectionKeys';
import { instanceId } from '../../../utils/uniqueId';
import { resolveLocalizedText } from '../../../utils/localizedText';
import { isFilledValue } from '../../../utils/form/inputValue';

const POSSIBLE_LANGS = ['en', 'uk', 'de', 'fr', 'es', 'it', 'pl'];

/** The language code of an entry of the language list: a string, or an object { value, text }. */
const codeOf = lang => String(typeof lang === 'string' ? lang : (lang?.value ?? lang?.code ?? ''));

/**
 * Extract language-keyed data from various input formats:
 * 1. Wrapped:       { mls_key: { en: { field: 'v' } } }   → { en: { field: 'v' } }
 * 2. Lang-keys:     { en: { field: 'v' }, uk: {...} }      → same (already internal)
 * 3. Flat multilang:{ field: { en: 'v', uk: 'v' } }       → { en: { field: 'v' }, uk: {...} }
 *    Only for a section that is flat: a keyless one (it emits flat), or one with the option `flat: true`.
 *    A keyed section reads its own key only - its siblings' fields are not its data.
 */
function extractLangData(data, key, flat = !key) {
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

    return v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).some(lk => POSSIBLE_LANGS.includes(lk));
  });

  if (flat && isFlatMultiLang) {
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

/** A section is flat when it has no key (it emits flat data) or says so with the option `flat: true`. */
function isFlatSection(input, key) {
  if (!key) {
    return true;
  }

  return !!(input && typeof input.getOption === 'function' && input.getOption('flat', false) === true);
}

export default {
  name: 'MultiLangSection',

  components: {
    // SSR-safety: unwrap `.default` (see SwitchSection.vue for full rationale).
    // `defineAsyncComponent` is not optional in Vue 3 — a component registered as a
    // bare function is a FUNCTIONAL component there, and the promise it returns is
    // rendered as the text "[object Promise]".
    EditFormInputs: NestedEditFormInputs
  },

  // The forms below this section: its tabs choose the language and the data they hold is per language already, so a
  // `multi_lang` flag on a field there is ignored (no switch, no mark) - see `langMode` in EditFormInputs.vue.
  provide() {
    return { [EFI_LANG_MODE_KEY]: 'section' };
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
    uiAdapter: {
      type: [String, Object],
      default: null
    }
  },

  emits: ['update:modelValue', 'update:value', 'update:data', 'input', 'language-changed'],

  setup() {
    // UI texts (the form's locale) and the ids that tie each tab to the panel it controls.
    return { i18n: useUiI18n(), idBase: instanceId('efi-mls') };
  },

  data() {
    const rawData = this.modelValue || this.value || {};
    const key = this.input && this.input.getKey ? this.input.getKey() : null;
    const initialData = extractLangData(rawData, key, isFlatSection(this.input, key));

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

    // The schema's own label / description: a plain string, or a per-language map ({ en, uk, de }) read by
    // the UI locale first, then the section's language.
    schemaTexts() {
      return this.input && typeof this.input.toObject === 'function' ? this.input.toObject() || {} : {};
    },

    inputLabel() {
      const raw = this.schemaTexts.label;

      if (raw && typeof raw === 'object') {
        return resolveLocalizedText(raw, this.i18n.locale.value, this.currentLanguage);
      }

      if (this.input && this.input.getLabel && typeof this.input.getLabel === 'function') {
        return this.input.getLabel();
      }

      return this.input.label || '';
    },

    inputDescription() {
      const raw = this.getInputOption('description') ?? this.schemaTexts.description;

      return raw ? resolveLocalizedText(raw, this.i18n.locale.value, this.currentLanguage) : '';
    },

    panelId() {
      return this.idBase + '-panel';
    },

    // One entry per language for the tabs (see ./tabs.ts): code, label, whether it holds a value, id, accessible name.
    languageTabs() {
      return this.languages.map(lang => {
        const label = this.languageLabels[lang] || lang.toUpperCase();
        const filled = isFilledValue(this.currentData ? this.currentData[lang] : undefined);
        const state = this.i18n.t(filled ? 'efi.langFilled' : 'efi.langEmpty');

        return { lang, label, filled, id: this.tabId(lang), ariaLabel: label + ' - ' + state };
      });
    },

    tabListLabel() {
      return this.inputLabel ? this.i18n.t('efi.languageOf', [this.inputLabel]) : this.i18n.t('efi.contentLanguage');
    },

    // "Editing: Українська": the language every field of the panel below edits.
    captionText() {
      return this.i18n.t('efi.editingLanguage', [
        this.languageLabels[this.currentLanguage] || String(this.currentLanguage).toUpperCase()
      ]);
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

    // The language codes (the list may hold strings or { value, text } objects).
    languages() {
      return this.rawLanguages.map(codeOf);
    },

    rawLanguages() {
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
      // the names the form's own language list gives ({ value, text })
      const listLabels = {};

      this.rawLanguages.forEach(lang => {
        if (lang && typeof lang === 'object' && lang.text) {
          listLabels[codeOf(lang)] = lang.text;
        }
      });

      return { ...defaultLabels, ...listLabels, ...customLabels };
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
      return resolveAdapterComponent('structure/MultiLangSection', this.resolvedAdapter, NativeAdapter);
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
    if (!this.currentLanguage) {
      this.currentLanguage = this.defaultLanguage;
    }

    // Initialize data for all languages — reassign whole object so
    // reactivity picks up the new keys at once.
    const seeded = { ...this.currentData };
    let added = false;

    this.languages.forEach(lang => {
      if (!seeded[lang]) {
        seeded[lang] = {};
        added = true;
      }
    });

    if (added) {
      this.currentData = seeded;
    }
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

    log(level, message, ...args) {
      this.logger.log(level, this.$options.name || 'Structure', message, ...args);
    },

    // The parent passes the full form data; only the slice under this section's key is read.
    _syncFromParent(newValue) {
      if (!newValue || typeof newValue !== 'object') {
        return;
      }

      const key = this.input && this.input.getKey ? this.input.getKey() : null;
      const extracted = extractLangData(newValue, key, isFlatSection(this.input, key));

      if (Object.keys(extracted).length > 0 && !isEqual(extracted, this.currentData)) {
        this.currentData = { ...extracted };
      }
    },

    getLanguageData(lang) {
      if (!this.currentData || typeof this.currentData !== 'object') {
        return {};
      }

      return this.currentData[lang] || {};
    },

    tabId(lang) {
      return this.idBase + '-tab-' + lang;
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
      const mergedLangData = merge({}, existingLangData, data);

      this.currentData = {
        ...this.currentData,
        [lang]: mergedLangData
      };

      this.emitUpdate();
    },

    emitUpdate() {
      const updatedData = { ...this.currentData };
      const key = this.input && this.input.getKey ? this.input.getKey() : null;

      if (!isFlatSection(this.input, key)) {
        // Emit wrapped: { mls_key: { en: { field: '...' }, uk: { ... } } }
        this.emitStructureUpdate({ [key]: updatedData });
      } else {
        // Flat section (no key, or `flat: true`) — convert { en: { field: 'v' } } → { field: { en: 'v', uk: 'v' } }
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
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
  border-radius: var(--efi-radius, 0.5rem);
  background: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #fafafa));
}

.multilang-section__legend {
  width: auto;
  padding: 0 0.5rem;
  margin-bottom: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--efi-color-text, var(--efi-host-color-text, #495057));
}

.multilang-selector {
  margin-bottom: 1rem;
}

.multilang-content {
  width: 100%;
}
</style>
