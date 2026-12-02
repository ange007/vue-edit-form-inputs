<template>
  <div class="container-fluid">
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <div>
          <h5 class="mb-0">UI Framework Adapter Tests</h5>
          <small class="text-muted">
            Current: <strong>{{ selectedAdapter }}</strong>
            <span v-if="currentAdapter" class="badge badge-success ms-1">✓ Active</span>
            <span v-else class="badge badge-warning ms-1">⚠ Not Found</span>
          </small>
        </div>
        <div>
          <label class="me-2 mb-0">UI Framework:</label>
          <select v-model="selectedAdapter" class="form-control w-auto d-inline-block">
            <option v-for="option in adapterOptions" :key="option.value" :value="option.value">
              {{ option.text }}
            </option>
          </select>
        </div>
      </div>

      <div class="card-body">
        <ul class="nav nav-tabs mb-3">
          <li v-for="tab in tabs" :key="tab.id" class="nav-item">
            <a class="nav-link" :class="{ active: activeTab === tab.id }" href="#" @click.prevent="activeTab = tab.id">
              {{ tab.label }}
            </a>
          </li>
        </ul>

        <div class="tab-content">
          <div v-if="activeTab === 'basic'" class="tab-pane active">
            <div class="row">
              <div class="col-md-6">
                <form @submit.prevent="onSubmit('basic')">
                  <edit-form-inputs
                    v-if="formDataReady"
                    :key="'basic-' + selectedAdapter"
                    :model-value="formData.basic"
                    :schema="schemas.basic"
                    :options="{ debounceWait: 50, isFlatten: true, logging: { enabled: true, level: 'warn' } }"
                    :ui-adapter="currentAdapter"
                    :deep-level="1"
                    @update:modelValue="updateFormData('basic', $event)"
                  />
                  <button type="submit" class="btn btn-primary mt-3">Submit</button>
                </form>
              </div>
              <div class="col-md-6">
                <pre class="bg-light p-3">{{ JSON.stringify(formData.basic, null, 2) }}</pre>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'advanced'" class="tab-pane active">
            <div class="mb-3 p-2 border rounded bg-light">
              <strong class="me-2">UI locale:</strong>
              <label class="me-2"> <input v-model="uiLocale" type="radio" value="en" /> en </label>
              <label class="me-2"> <input v-model="uiLocale" type="radio" value="uk" /> uk (with overrides) </label>
              <small class="d-block text-muted mt-1">Try gradient, image, color-palette — labels change.</small>
            </div>

            <div class="row">
              <div class="col-md-6">
                <form @submit.prevent="onSubmit('advanced')">
                  <edit-form-inputs
                    v-if="formDataReady"
                    :key="'advanced-' + selectedAdapter + '-' + uiLocale"
                    :model-value="formData.advanced"
                    :schema="schemas.advanced"
                    :options="{ debounceWait: 50, isFlatten: true, logging: { enabled: true, level: 'warn' } }"
                    :ui-adapter="currentAdapter"
                    :locale="uiLocale"
                    :messages="uiMessages"
                    :deep-level="1"
                    @update:modelValue="updateFormData('advanced', $event)"
                  />
                  <button type="submit" class="btn btn-primary mt-3">Submit</button>
                </form>
              </div>
              <div class="col-md-6">
                <pre class="bg-light p-3">{{ JSON.stringify(formData.advanced, null, 2) }}</pre>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'structure'" class="tab-pane active">
            <div class="mb-3">
              <label class="form-label">Data Structure Mode:</label>
              <div class="btn-group" :class="currentAdapter === 'native' ? 'btn-group-native' : ''" role="group">
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="[
                    currentAdapter === 'native'
                      ? isFlatten
                        ? 'btn-native btn-native-primary'
                        : 'btn-native btn-native-outline-secondary'
                      : isFlatten
                        ? 'btn-primary'
                        : 'btn-outline-secondary'
                  ]"
                  @click="isFlatten = true"
                >
                  Flatten
                </button>
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="[
                    currentAdapter === 'native'
                      ? !isFlatten
                        ? 'btn-native btn-native-primary'
                        : 'btn-native btn-native-outline-secondary'
                      : !isFlatten
                        ? 'btn-primary'
                        : 'btn-outline-secondary'
                  ]"
                  @click="isFlatten = false"
                >
                  Structured
                </button>
              </div>
              <small class="form-text text-muted d-block mt-1">
                {{
                  isFlatten
                    ? 'Flatten mode: All fields at root level (e.g., "tabs.main.text")'
                    : 'Structured mode: Nested object structure'
                }}
              </small>
            </div>

            <!-- useClearKey option (only for Flatten mode) -->
            <div v-if="isFlatten" class="mb-3">
              <div class="form-check">
                <input id="useClearKey" v-model="useClearKey" type="checkbox" class="form-check-input" />
                <label for="useClearKey" class="form-check-label">
                  <strong>Use Clear Keys</strong> (no tab prefix)
                </label>
              </div>
              <small class="form-text text-muted">
                {{
                  useClearKey
                    ? '⚠️ Keys without prefix (e.g., "text" instead of "main.text"). Duplicates will be warned in console.'
                    : 'Keys with tab prefix (e.g., "main.text", "list.items")'
                }}
              </small>
            </div>

            <div class="row">
              <div class="col-md-6">
                <form @submit.prevent="onSubmit('structure')">
                  <edit-form-inputs
                    v-if="formDataReady"
                    :key="'structure-' + selectedAdapter + '-' + isFlatten + '-' + useClearKey"
                    :model-value="formData.structure"
                    :schema="schemas.structure"
                    :options="{ debounceWait: 50, useClearKey: useClearKey, logging: { enabled: true, level: 'warn' } }"
                    :ui-adapter="currentAdapter"
                    :is-flatten="isFlatten"
                    :deep-level="1"
                    @update:modelValue="updateFormData('structure', $event)"
                  />
                  <button type="submit" class="btn btn-primary mt-3">Submit</button>
                </form>
              </div>
              <div class="col-md-6">
                <pre class="bg-light p-3">{{ JSON.stringify(formData.structure, null, 2) }}</pre>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'conditional'" class="tab-pane active">
            <p class="text-muted small">
              Demo of <code>visible</code> rule with operators (equals, not_equals, greater_than, contains, not_empty,
              etc.). Each input below appears only when its rule matches. Try changing values above each conditional
              input.
            </p>
            <div class="row">
              <div class="col-md-6">
                <form @submit.prevent="onSubmit('conditional')">
                  <edit-form-inputs
                    v-if="formDataReady"
                    :key="'conditional-' + selectedAdapter"
                    :model-value="formData.conditional"
                    :schema="schemas.conditional"
                    :options="{ debounceWait: 50, isFlatten: true, logging: { enabled: true, level: 'warn' } }"
                    :ui-adapter="currentAdapter"
                    :deep-level="1"
                    @update:modelValue="updateFormData('conditional', $event)"
                  />
                  <button type="submit" class="btn btn-primary mt-3">Submit</button>
                </form>
              </div>
              <div class="col-md-6">
                <pre class="bg-light p-3">{{ JSON.stringify(formData.conditional, null, 2) }}</pre>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'validation'" class="tab-pane active">
            <div class="row">
              <div class="col-md-6">
                <form @submit.prevent="onSubmit('validation')">
                  <edit-form-inputs
                    v-if="formDataReady"
                    :key="'validation-' + selectedAdapter"
                    :model-value="formData.validation"
                    :schema="schemas.validation"
                    :options="{ debounceWait: 50, isFlatten: true, logging: { enabled: true, level: 'warn' } }"
                    :ui-adapter="currentAdapter"
                    @update:modelValue="updateFormData('validation', $event)"
                  />
                  <button type="submit" class="btn btn-primary mt-3">Submit</button>
                </form>
              </div>
              <div class="col-md-6">
                <pre class="bg-light p-3">{{ JSON.stringify(formData.validation, null, 2) }}</pre>
              </div>
            </div>
          </div>

          <div v-if="activeTab === 'multilang'" class="tab-pane active">
            <h5 class="mb-3">Per-input + multilang-section</h5>
            <p class="text-muted small">
              Each input owns selector (append/prepend/top/bottom) + structural <code>multilang-section</code> block.
            </p>
            <div class="row">
              <div class="col-md-6">
                <form @submit.prevent="onSubmit('multilang')">
                  <edit-form-inputs
                    v-if="formDataReady"
                    :key="'multilang-' + selectedAdapter"
                    :model-value="formData.multilang"
                    :schema="schemas.multilang"
                    :options="{ debounceWait: 50, isFlatten: true, logging: { enabled: true, level: 'warn' } }"
                    :ui-adapter="currentAdapter"
                    @update:modelValue="updateFormData('multilang', $event)"
                    @update:inputLanguage="onInputLanguageChange"
                  />
                  <button type="submit" class="btn btn-primary mt-3">Submit</button>
                </form>
              </div>
              <div class="col-md-6">
                <pre class="bg-light p-3">{{ JSON.stringify(formData.multilang, null, 2) }}</pre>
              </div>
            </div>

            <hr class="my-4" />

            <h5 class="mb-3">Form-wide <code>isMultiLang</code> (global selector dedup)</h5>
            <p class="text-muted small">
              Single top-level selector switches all nested multiLang inputs reactively. Per-input selectors hidden.
            </p>
            <div class="row">
              <div class="col-md-6">
                <form @submit.prevent="onSubmit('multilangGlobal')">
                  <edit-form-inputs
                    v-if="formDataReady"
                    :key="'multilangGlobal-' + selectedAdapter"
                    :model-value="formData.multilangGlobal"
                    :schema="schemas.multilangGlobal"
                    :is-multi-lang="true"
                    :lang-list="[
                      { value: 'en', text: 'EN' },
                      { value: 'uk', text: 'UK' }
                    ]"
                    :options="{ debounceWait: 50, isFlatten: false, logging: { enabled: true, level: 'warn' } }"
                    :ui-adapter="currentAdapter"
                    @update:modelValue="updateFormData('multilangGlobal', $event)"
                  />
                  <button type="submit" class="btn btn-primary mt-3">Submit</button>
                </form>
              </div>
              <div class="col-md-6">
                <pre class="bg-light p-3">{{ JSON.stringify(formData.multilangGlobal, null, 2) }}</pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import EditFormInputs from './EditFormInputs.vue';
import { convertBetweenModes } from '../utils/dataFormatConverter';
import {
  basicSchema,
  advancedSchema,
  validationSchema,
  conditionalSchema,
  structureSchema,
  variantsSchema
} from './testForm/schemas';

const adapters = {
  native: 'native',
  bootstrap: 'bootstrapVue3',
  'bootstrap-vue3-shim': 'bootstrap-vue3-shim',
  bootstrapVue3: 'bootstrapVue3',
  vuetify: 'vuetify3',
  vuetify3: 'vuetify3',
  tailwind: 'tailwind3',
  tailwind3: 'tailwind3'
};

const tryInitializePlugins = async () => {
  try {
    // eslint-disable-next-line no-console
    console.log('[TestForm] Attempting to initialize plugins...');
    const pluginsModule = await import(
      /* webpackChunkName: "form-input-plugins" */
      // A host app aliases @base/components to its shared widgets; this harness is only built inside such an app.
      '@base/components/vue-form-inputs-plugins'
    );

    // eslint-disable-next-line no-console
    console.log('[TestForm] Plugins module loaded:', pluginsModule);
    const initializeFormInputPlugins = pluginsModule.initializeFormInputPlugins || pluginsModule.default;

    if (typeof initializeFormInputPlugins === 'function') {
      initializeFormInputPlugins();
      // eslint-disable-next-line no-console
      console.log('✓ Form input plugins initialized');
    } else {
      // eslint-disable-next-line no-console
      console.error('[TestForm] initializeFormInputPlugins is not a function:', typeof initializeFormInputPlugins);
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[TestForm] Error loading plugins:', e);
  }
};

const TestForm = {
  name: 'TestForm',
  components: {
    EditFormInputs
  },

  data() {
    return {
      selectedAdapter: 'bootstrap',
      activeTab: 'basic',
      currentLanguage: 'en',
      isFlatten: true,
      useClearKey: false,
      formDataReady: false,
      uiLocale: 'en',
      uiMessages: {
        uk: {
          'gradient.type': 'Тип',
          'gradient.angle': 'Кут',
          'gradient.removeStop': 'Видалити стоп',
          'gradient.addStop': '+ Додати стоп',
          'gradient.linear': 'Лінійний',
          'gradient.radial': 'Радіальний',
          'colorPalette.theme': 'Тема',
          'colorPalette.custom': 'Власний',
          'colorPalette.clear': 'Очистити',
          'image.url': 'URL',
          'image.upload': 'Завантажити',
          'image.uploading': 'Завантаження...',
          'image.removeImage': 'Видалити зображення',
          'image.enterUrl': 'Введіть URL зображення...',
          'tags.addTag': 'Додати тег...',
          'tags.addTags': 'Додати теги...',
          'tags.add': 'Додати',
          'selectSearch.noOptions': 'Немає варіантів',
          'selectSearch.clear': 'Очистити'
        }
      },
      multiLangLanguages: {
        product_name: 'en',
        product_title: 'en',
        product_description: 'en',
        category: 'en'
      },
      tabs: [
        { id: 'basic', label: 'Basic Inputs' },
        { id: 'advanced', label: 'Advanced Inputs' },
        { id: 'structure', label: 'Structure' },
        { id: 'conditional', label: 'Conditional' },
        { id: 'validation', label: 'Validation' },
        { id: 'multilang', label: 'Multi-Language' }
      ],
      adapterOptions: [
        { value: 'native', text: '🔧 Plain HTML (Native)' },
        { value: 'bootstrap', text: '🎨 Bootstrap Vue Next' },
        { value: 'vuetify', text: '🎨 Vuetify 3 (if installed)' },
        { value: 'tailwind', text: '🎨 Tailwind' }
      ],
      formData: {
        basic: {
          text: 'Test',
          password: 'Password123',
          email: 'email@example.com',
          number: 11,
          textarea: 'TextArea333',
          date: '',
          time: '',
          color: '#7367f0',
          range: 50,
          file: null,
          checkbox: false,
          switch: false,
          radio: '',
          select: ''
        },
        advanced: {
          tags: [],
          richtext: '',
          file: null,
          checkboxgroup: [],
          spinumber: 0,
          alignment: 'center',
          features: ['feature1', 'feature3'],
          eventStart: '2026-04-25T14:30',
          vacationPeriod: { start: '2026-06-01', end: '2026-06-15' },
          countrySearch: 'ua',
          countryNoSearch: '',
          countryMulti: ['ua', 'de'],
          countryMlSearch: 'ua',
          selectNativeSearch: null,
          selectNativeMulti: [],
          selectNativePlain: null,
          brandColor: '#0d6efd',
          brandColorThemed: '#dc3545',
          brandColorPaletteOnly: '#000000',
          heroGradient: {
            type: 'linear',
            angle: 135,
            stops: [
              { color: '#0d6efd', position: 0 },
              { color: '#6610f2', position: 100 }
            ]
          }
        },
        structure: {
          firstName: '',
          lastName: '',
          // Address fields — initial as flat dotted keys (initial isFlatten=true).
          // Toggle to Structured collapses them into `address: { city, zip, country }`.
          'address.city': '',
          'address.zip': '',
          'address.country': '',
          text: 'Sample text',
          description: '',
          number: 42,
          color: '#FF5733',
          checkbox: true,
          switch: false,
          items: [],
          compactItems: [
            { _key: 'k1', text: 'Compact item 1', active: true },
            { _key: 'k2', text: 'Compact item 2', active: false }
          ],
          compactNative: [
            { text: 'Native item 1', active: true },
            { text: 'Native item 2', active: false },
            { text: 'Native item 3', active: true }
          ],
          sectionText: '',
          sectionEmail: '',
          // Profile — flat dotted keys to match initial isFlatten=true.
          // Toggle to Structured collapses into `profile: { bio, website }`.
          'profile.bio': '',
          'profile.website': '',
          // Toggle Structured collapses to `userPrefs: { general: {...}, notifications: {...} }`.
          'userPrefs.general.displayName': '',
          'userPrefs.general.language': 'en',
          'userPrefs.notifications.emailOptIn': false,
          'userPrefs.notifications.pushOptIn': false,
          enableFeature: false,
          advancedOption1: '',
          advancedOption2: null,
          // Accordion data
          answer1: '',
          answer2: '',
          answer3: '',
          siteName: '',
          siteEmail: '',
          theme: 'light'
        },
        validation: {
          username: '',
          email: '',
          age: '',
          companyName: 'personal',
          taxId: '',
          startDate: '',
          endDate: ''
        },
        conditional: {
          role: 'user',
          adminNotes: '',
          age: 21,
          adultConfirm: false,
          status: 'active',
          banReason: '',
          tags: [],
          tagsDescription: '',
          isAdmin: false,
          active: true,
          adminPanel: '',
          exprDemo: '',
          exprDemo2: ''
        },
        multilang: {
          section_title: { en: 'Section Title', uk: 'Назва секції' },
          section_description: { en: 'Section Description', uk: 'Опис секції' },
          section_keywords: { en: 'keywords, seo', uk: 'ключові слова' },

          product_name: { en: 'Product', uk: 'Товар' },
          product_title: { en: 'Product Title', uk: 'Назва товару' },
          product_description: { en: 'Product description', uk: 'Опис товару' },
          category: { en: 'Category', uk: 'Категорія' }
        },
        // Form-wide isMultiLang demo (single global selector deduplicates per-input)
        multilangGlobal: {
          fw_title: { en: 'Global Title EN', uk: 'Глобальна назва UK' },
          fw_subtitle: { en: 'Global Subtitle EN', uk: 'Глобальний підзаголовок UK' },
          fw_body: { en: 'Body text in EN', uk: 'Текст у UK' }
        }
      }
    };
  },

  computed: {
    currentAdapter() {
      const adapterName = adapters[this.selectedAdapter];

      console.log('[TestForm] selectedAdapter:', this.selectedAdapter);
      console.log('[TestForm] adapterName from mapping:', adapterName);
      console.log('[TestForm] Available adapters:', Object.keys(adapters));

      if (!adapterName) {
        console.warn('[TestForm] No adapter found for:', this.selectedAdapter);

        return 'native'; // Fallback to native
      }

      console.log('[TestForm] Using adapter:', adapterName);

      return adapterName;
    },

    schemas() {
      return {
        basic: basicSchema,
        advanced: advancedSchema,
        validation: validationSchema,
        multilang: this.getMultilangSchema(),
        multilangGlobal: this.getMultilangGlobalSchema(),
        conditional: conditionalSchema,
        structure: structureSchema,
        variants: variantsSchema
      };
    }
  },

  async mounted() {
    console.warn('[TestForm] ✅ MOUNTED with formData.basic keys:', Object.keys(this.formData.basic));

    this.formDataReady = true;

    await tryInitializePlugins();
    this.$forceUpdate();
  },

  watch: {
    selectedAdapter(newAdapter, oldAdapter) {
      console.log('[TestForm] 🔄 Adapter changed:', oldAdapter, '→', newAdapter);
      console.log('[TestForm] currentAdapter:', this.currentAdapter);

      // Force re-render all EditFormInputs components when adapter changes
      this.formDataReady = false;
      this.$nextTick(() => {
        this.formDataReady = true;
        this.$forceUpdate();
        console.log('[TestForm] ✅ Components re-rendered with new adapter');
      });
    },

    currentAdapter(newVal, oldVal) {
      console.log('[TestForm] 🎨 currentAdapter changed:', oldVal, '→', newVal);
    },

    isFlatten(newVal, oldVal) {
      console.log('[TestForm] 📊 isFlatten changed:', oldVal, '→', newVal);

      if (this.formData.structure && Object.keys(this.formData.structure).length > 0) {
        this.formData.structure = convertBetweenModes(
          this.formData.structure,
          { isFlatten: oldVal, useClearKey: this.useClearKey },
          { isFlatten: newVal, useClearKey: this.useClearKey }
        );
      }

      // Force re-render
      this.formDataReady = false;
      this.$nextTick(() => {
        this.formDataReady = true;
      });
    },

    useClearKey(newVal, oldVal) {
      console.log('[TestForm] 🔑 useClearKey changed:', oldVal, '→', newVal);

      if (this.isFlatten && this.formData.structure && Object.keys(this.formData.structure).length > 0) {
        this.formData.structure = convertBetweenModes(
          this.formData.structure,
          { isFlatten: true, useClearKey: oldVal },
          { isFlatten: true, useClearKey: newVal }
        );
      }

      // Force re-render
      this.formDataReady = false;
      this.$nextTick(() => {
        this.formDataReady = true;
      });
    }
  },

  methods: {
    getMultilangGlobalSchema() {
      return [
        { key: 'fw_title', type: 'text', label: 'Title', placeholder: 'Title...', multiLang: true },
        { key: 'fw_subtitle', type: 'text', label: 'Subtitle', placeholder: 'Subtitle...', multiLang: true },
        {
          key: 'fw_body',
          type: 'textarea',
          label: 'Body',
          placeholder: 'Body...',
          multiLang: true,
          options: { rows: 4 }
        }
      ];
    },

    getMultilangSchema() {
      return [
        {
          type: 'multilang-section',
          label: 'Content Translation (Section)',
          languages: ['en', 'uk'],
          defaultLanguage: 'en',
          inputs: [
            { key: 'section_title', type: 'text', label: 'Title', placeholder: 'Enter title...' },
            {
              key: 'section_description',
              type: 'textarea',
              label: 'Description',
              placeholder: 'Enter description...',
              options: { rows: 4 }
            },
            { key: 'section_keywords', type: 'text', label: 'Keywords', placeholder: 'Enter keywords...' }
          ]
        },

        {
          key: 'product_name',
          type: 'text',
          label: 'Product Name (Append)',
          placeholder: 'Enter product name...',
          multiLang: true,
          availableLanguages: ['en', 'uk'],
          currentLanguage: 'en',
          languageSelectorPosition: 'append'
        },
        {
          key: 'product_title',
          type: 'text',
          label: 'Product Title (Prepend)',
          placeholder: 'Enter product title...',
          multiLang: true,
          availableLanguages: ['en', 'uk'],
          currentLanguage: 'en',
          languageSelectorPosition: 'prepend'
        },
        {
          key: 'product_description',
          type: 'textarea',
          label: 'Product Description (Top - default)',
          placeholder: 'Enter product description...',
          multiLang: true,
          options: { rows: 3 },
          availableLanguages: ['en', 'uk'],
          currentLanguage: 'en',
          languageSelectorPosition: 'top'
        },
        {
          key: 'category',
          type: 'text',
          label: 'Category (Bottom)',
          placeholder: 'Enter category...',
          multiLang: true,
          availableLanguages: ['en', 'uk'],
          currentLanguage: 'en',
          languageSelectorPosition: 'bottom'
        }
      ];
    },

    updateFormData(formType, newData) {
      // Merge, do not replace: data from other columns must survive.
      this.formData[formType] = { ...this.formData[formType], ...newData };
      this.$emit(`${formType}:updated`, this.formData[formType]);
    },

    onSubmit(formType) {
      console.log(`Submitting ${formType} form:`, this.formData[formType]);
      this.$emit(`${formType}:submit`, this.formData[formType]);
    },

    onInputLanguageChange({ key, language }) {
      if (key && this.multiLangLanguages.hasOwnProperty(key)) {
        this.multiLangLanguages[key] = language;
        console.log(`[TestForm] Language changed for ${key}: ${language}`);
      }
    }
  }
};

export default TestForm;
</script>

<!-- The dev harness' own native-adapter button group (unscoped, as it always was) -->
<style lang="scss">
.btn-group-native {
  display: inline-flex;
  vertical-align: middle;

  .btn-native {
    position: relative;
    flex: 0 1 auto;
    margin: 0;

    &:not(:first-child) {
      border-start-start-radius: 0;
      border-end-start-radius: 0;
      margin-inline-start: -1px;
    }

    &:not(:last-child) {
      border-start-end-radius: 0;
      border-end-end-radius: 0;
    }

    &:hover,
    &:focus {
      z-index: 1;
    }

    &.active {
      z-index: 2;
    }
  }
}

.btn-native {
  display: inline-block;
  font-weight: 400;
  text-align: center;
  white-space: nowrap;
  vertical-align: middle;
  user-select: none;
  border: 1px solid transparent;
  padding: 0.375rem 0.75rem;
  font-size: 1rem;
  line-height: 1.5;
  border-radius: var(--efi-radius, 0.25rem);
  transition:
    border-color 0.15s ease-in-out,
    box-shadow 0.15s ease-in-out;
  cursor: pointer;

  &:focus {
    outline: 0;
    box-shadow: 0 0 0 0.2rem var(--efi-color-focus-ring, var(--efi-host-color-focus-ring, rgba(0, 123, 255, 0.25)));
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
}

.btn-native-primary {
  color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
  background-color: var(--efi-color-primary, var(--efi-host-color-primary, #007bff));
  border-color: var(--efi-color-primary, var(--efi-host-color-primary, #007bff));

  &:hover:not(:disabled) {
    background-color: var(--efi-color-primary-hover, var(--efi-host-color-primary-hover, #0069d9));
    border-color: var(--efi-color-primary-hover, var(--efi-host-color-primary-hover, #0062cc));
  }

  &.active {
    background-color: var(--efi-color-primary-hover, var(--efi-host-color-primary-hover, #0062cc));
    border-color: var(--efi-color-primary-hover, var(--efi-host-color-primary-hover, #005cbf));
  }
}

.btn-native-outline-secondary {
  color: var(--efi-color-text-muted, var(--efi-host-color-text-muted, #6c757d));
  background-color: transparent;
  border-color: var(--efi-color-border-strong, #6c757d);

  &:hover:not(:disabled) {
    color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
    background-color: var(--efi-color-secondary, var(--efi-host-color-secondary, #6c757d));
    border-color: var(--efi-color-border-strong, #6c757d);
  }

  &.active {
    color: var(--efi-color-on-primary, var(--efi-host-color-on-primary, #fff));
    background-color: var(--efi-color-secondary, var(--efi-host-color-secondary, #6c757d));
    border-color: var(--efi-color-border-strong, #6c757d);
  }
}

.btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: var(--efi-font-size-sm, 0.875rem);
  border-radius: var(--efi-radius, 0.2rem);
}

.btn-lg {
  padding: 0.5rem 1rem;
  font-size: 1.25rem;
  border-radius: var(--efi-radius, 0.3rem);
}
</style>

<style scoped>
.container-fluid {
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
  margin-right: auto;
  margin-left: auto;
}

.card {
  border: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
  border-radius: var(--efi-radius, 0.375rem);
  margin-bottom: 1rem;
}

.card-header {
  border-bottom: 1px solid var(--efi-color-border, var(--efi-host-color-border, #dee2e6));
  padding: 0.75rem 1rem;
}

.card-body {
  padding: 1rem;
}

pre {
  font-size: var(--efi-font-size-sm, 0.875rem);
  max-height: 200px;
  overflow-y: auto;
  border-radius: var(--efi-radius, 0.25rem);
}

.bg-light {
  background-color: var(--efi-color-surface-muted, var(--efi-host-color-surface-muted, #f8f9fa)) !important;
}

.row {
  display: flex;
  flex-wrap: wrap;
  margin-right: -15px;
  margin-left: -15px;
}

.col-md-6 {
  position: relative;
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
}

@media (min-width: 768px) {
  .col-md-6 {
    flex: 0 0 50%;
    max-width: 50%;
  }
}
</style>
