<template>
  <div class="container-fluid">
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <div>
          <h5 class="mb-0">UI Framework Adapter Tests</h5>
          <small class="text-muted">
            Current: <strong>{{ selectedAdapter }}</strong>
            <span v-if="currentAdapter" class="badge badge-success ml-1">✓ Active</span>
            <span v-else class="badge badge-warning ml-1">⚠ Not Found</span>
          </small>
        </div>
        <div>
          <label class="mr-2 mb-0">UI Framework:</label>
          <select v-model="selectedAdapter" class="form-control w-auto d-inline-block">
            <option
              v-for="option in adapterOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.text }}
            </option>
          </select>
        </div>
      </div>

      <div class="card-body">
        <!-- Tabs -->
        <ul class="nav nav-tabs mb-3">
          <li v-for="tab in tabs" :key="tab.id" class="nav-item">
            <a
              class="nav-link"
              :class="{ active: activeTab === tab.id }"
              href="#"
              @click.prevent="activeTab = tab.id"
            >
              {{ tab.label }}
            </a>
          </li>
        </ul>

        <!-- Tab Content -->
        <div class="tab-content">
          <!-- Basic Inputs -->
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

          <!-- Advanced Inputs -->
          <div v-if="activeTab === 'advanced'" class="tab-pane active">
            <!-- i18n demo: locale selector + consumer override -->
            <div class="mb-3 p-2 border rounded bg-light">
              <strong class="me-2">UI locale:</strong>
              <label class="me-2">
                <input v-model="uiLocale" type="radio" value="en" /> en
              </label>
              <label class="me-2">
                <input v-model="uiLocale" type="radio" value="uk" /> uk (with overrides)
              </label>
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

          <!-- Structure Components -->
          <div v-if="activeTab === 'structure'" class="tab-pane active">
            <div class="mb-3">
              <label class="form-label">Data Structure Mode:</label>
              <div
                class="btn-group"
                :class="currentAdapter === 'native' ? 'btn-group-native' : ''"
                role="group"
              >
                <button
                  type="button"
                  class="btn btn-sm"
                  :class="[
                    currentAdapter === 'native'
                      ? (isFlatten ? 'btn-native btn-native-primary' : 'btn-native btn-native-outline-secondary')
                      : (isFlatten ? 'btn-primary' : 'btn-outline-secondary')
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
                      ? (!isFlatten ? 'btn-native btn-native-primary' : 'btn-native btn-native-outline-secondary')
                      : (!isFlatten ? 'btn-primary' : 'btn-outline-secondary')
                  ]"
                  @click="isFlatten = false"
                >
                  Structured
                </button>
              </div>
              <small class="form-text text-muted d-block mt-1">
                {{ isFlatten ? 'Flatten mode: All fields at root level (e.g., "tabs.main.text")' : 'Structured mode: Nested object structure' }}
              </small>
            </div>

            <!-- useClearKey option (only for Flatten mode) -->
            <div v-if="isFlatten" class="mb-3">
              <div class="form-check">
                <input
                  id="useClearKey"
                  v-model="useClearKey"
                  type="checkbox"
                  class="form-check-input"
                />
                <label for="useClearKey" class="form-check-label">
                  <strong>Use Clear Keys</strong> (no tab prefix)
                </label>
              </div>
              <small class="form-text text-muted">
                {{ useClearKey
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

          <!-- Conditional Visibility -->
          <div v-if="activeTab === 'conditional'" class="tab-pane active">
            <p class="text-muted small">
              Demo of <code>visible</code> rule with operators (equals, not_equals, greater_than, contains, not_empty, etc.).
              Each input below appears only when its rule matches. Try changing values above each conditional input.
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

          <!-- Validation -->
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

          <!-- Multi-Language -->
          <div v-if="activeTab === 'multilang'" class="tab-pane active">
            <h5 class="mb-3">Per-input + multilang-section</h5>
            <p class="text-muted small">Each input owns selector (append/prepend/top/bottom) + structural <code>multilang-section</code> block.</p>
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
            <p class="text-muted small">Single top-level selector switches all nested multiLang inputs reactively. Per-input selectors hidden.</p>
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

// Define available adapters (names from adapters/index.ts registry)
const adapters = {
  native: 'native',
  bootstrap: 'bootstrapVue2',
  'bootstrap-vue3-shim': 'bootstrap-vue3-shim',
  bootstrapVue2: 'bootstrapVue2',
  vuetify: 'vuetify2',
  vuetify2: 'vuetify2',
  tailwind2: 'tailwind2',
  tailwind3: 'tailwind3'
};

// Async import for plugin initialization
const tryInitializePlugins = async () => {
  try {
    // eslint-disable-next-line no-console
    console.log('[TestForm] Attempting to initialize plugins...');
    const pluginsModule = await import(
      /* webpackChunkName: "form-input-plugins" */
      '@/components/vue-form-inputs-plugins'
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
      // i18n demo state — controls EFI locale prop in Advanced tab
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
      // Per-input language state for multiLang inputs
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
        { value: 'bootstrap', text: '🎨 Bootstrap Vue 2' },
        { value: 'vuetify', text: '🎨 Vuetify 2 (if installed)' },
        { value: 'tailwind2', text: '🎨 Tailwind 2 (if installed)' }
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
          // New types from feature parity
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
          // Phase 9 demo — keyed Tabs `userPrefs` (flatten=false). Initial flat dotted.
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
          // Phase 10B demo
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
          // Phase 10A demo
          exprDemo: '',
          exprDemo2: ''
        },
        multilang: {
          // MultiLang Section data
          section_title: { en: 'Section Title', uk: 'Назва секції' },
          section_description: { en: 'Section Description', uk: 'Опис секції' },
          section_keywords: { en: 'keywords, seo', uk: 'ключові слова' },

          // Individual MultiLang inputs data - different positions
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
        basic: [
          // Example of columns
          {
            type: 'columns',
            items: [
              {
                size: 6,
                inputs: [
                  { key: 'text', type: 'text', label: 'Text Input', placeholder: 'Enter text...' }
                ]
              },
              {
                size: 6,
                inputs: [
                  { key: 'email', type: 'email', label: 'Email', placeholder: 'email@example.com' }
                ]
              }
            ]
          },
          { key: 'password', type: 'password', label: 'Password', placeholder: 'Enter password...' },
          {
            type: 'columns',
            items: [
              {
                size: 4,
                inputs: [
                  { key: 'number', type: 'number', label: 'Number', options: { min: 0, max: 100 } }
                ]
              },
              {
                size: 4,
                inputs: [
                  { key: 'date', type: 'date', label: 'Date' }
                ]
              },
              {
                size: 4,
                inputs: [
                  { key: 'time', type: 'time', label: 'Time' }
                ]
              }
            ]
          },
          { key: 'textarea', type: 'textarea', label: 'Textarea', placeholder: 'Enter description...', options: { rows: 4 } },
          {
            type: 'columns',
            items: [
              {
                size: 6,
                inputs: [
                  { key: 'color', type: 'color', label: 'Color Picker' }
                ]
              },
              {
                size: 6,
                inputs: [
                  { key: 'range', type: 'range', label: 'Range Slider', options: { min: 0, max: 100, step: 5 } }
                ]
              }
            ]
          },
          { key: 'file', type: 'file', label: 'File Upload', options: { accept: 'image/*' } },
          {
            type: 'columns',
            items: [
              {
                size: 4,
                inputs: [
                  { key: 'checkbox', type: 'checkbox', label: 'CheckBox' }
                ]
              },
              {
                size: 4,
                inputs: [
                  { key: 'switch', type: 'switch', label: 'Switch' }
                ]
              },
              {
                size: 4,
                inputs: [
                  { key: 'radio', type: 'radio', label: 'Radio', items: [
                    { value: 'male', text: 'Male' },
                    { value: 'female', text: 'Female' },
                    { value: 'other', text: 'Other' }
                  ] }
                ]
              }
            ]
          },
          { key: 'select', type: 'select', label: 'Select', items: [
            { value: '', text: 'Select country...' },
            { value: 'ua', text: 'Ukraine' },
            { value: 'us', text: 'United States' },
            { value: 'gb', text: 'United Kingdom' },
            { value: 'de', text: 'Germany' }
          ] }
        ],
        advanced: [
          { key: 'tags', type: 'tags', label: 'Tags (comma separated)', placeholder: 'vue, react, angular' },
          { key: 'richtext', type: 'rich-text', label: 'Rich Text (fallback textarea)', placeholder: 'Enter formatted text...' },
          { key: 'checkboxgroup', type: 'checkbox-group', label: 'Select Features', options: { checkAll: true }, items: [
            { value: 'feature1', text: 'Feature 1' },
            { value: 'feature2', text: 'Feature 2' },
            { value: 'feature3', text: 'Feature 3' },
            { value: 'feature4', text: 'Feature 4' }
          ] },
          { key: 'spinumber', type: 'spin-number', label: 'Quantity', options: { min: 0, max: 100, step: 1 } },
          // ─── Newly ported types (feature parity) ───────────────────────
          {
            key: 'alignment',
            type: 'button-toggle-group',
            label: 'Alignment (single-select)',
            items: [
              { value: 'left', label: 'Left' },
              { value: 'center', label: 'Center' },
              { value: 'right', label: 'Right' },
              { value: 'justify', label: 'Justify' }
            ]
          },
          {
            key: 'features',
            type: 'button-toggle-group',
            label: 'Features (multi-select)',
            options: { multiple: true },
            items: [
              { value: 'feature1', label: 'Feature 1' },
              { value: 'feature2', label: 'Feature 2' },
              { value: 'feature3', label: 'Feature 3' }
            ]
          },
          { key: 'eventStart', type: 'date-time', label: 'Event Start (datetime-local)' },
          { key: 'vacationPeriod', type: 'date-range', label: 'Vacation Period (start/end)' },
          {
            key: 'countrySearch',
            type: 'combobox',
            label: 'Country — searchable (default)',
            placeholder: 'Type to search...',
            options: { clearable: true },
            items: [
              { value: 'ua', text: 'Ukraine' },
              { value: 'us', text: 'United States' },
              { value: 'gb', text: 'United Kingdom' },
              { value: 'de', text: 'Germany' },
              { value: 'fr', text: 'France' },
              { value: 'pl', text: 'Poland' },
              { value: 'jp', text: 'Japan' }
            ]
          },
          {
            key: 'countryNoSearch',
            type: 'combobox',
            label: 'Country — searchable=false, clearable',
            options: { searchable: false, clearable: true, noOptionsText: 'Немає варіантів' },
            items: [
              { value: 'ua', text: 'Ukraine' },
              { value: 'us', text: 'United States' },
              { value: 'gb', text: 'United Kingdom' },
              { value: 'de', text: 'Germany' }
            ]
          },
          {
            key: 'countryMulti',
            type: 'combobox',
            label: 'Countries — multi-select (multiple)',
            placeholder: 'Pick countries...',
            options: { multiple: true },
            items: [
              { value: 'ua', text: 'Ukraine' },
              { value: 'us', text: 'United States' },
              { value: 'gb', text: 'United Kingdom' },
              { value: 'de', text: 'Germany' },
              { value: 'fr', text: 'France' },
              { value: 'pl', text: 'Poland' }
            ]
          },
          {
            key: 'countryMlSearch',
            type: 'combobox',
            label: 'Country — multilang labels (currentLanguage=uk)',
            currentLanguage: 'uk',
            options: { clearable: true },
            items: [
              { value: 'ua', text: { en: 'Ukraine', uk: 'Україна' } },
              { value: 'us', text: { en: 'United States', uk: 'США' } },
              { value: 'de', text: { en: 'Germany', uk: 'Німеччина' } },
              { value: 'fr', text: { en: 'France', uk: 'Франція' } }
            ]
          },
          {
            key: 'selectNativeSearch',
            type: 'select',
            label: 'select (native) — searchable + clearable',
            placeholder: 'Пошук...',
            options: { searchable: true, clearable: true },
            items: [
              { value: 'ua', text: 'Ukraine' },
              { value: 'us', text: 'United States' },
              { value: 'gb', text: 'United Kingdom' },
              { value: 'de', text: 'Germany' },
              { value: 'fr', text: 'France' },
              { value: 'pl', text: 'Poland' }
            ]
          },
          {
            key: 'selectNativeMulti',
            type: 'select',
            label: 'select (native) — multiple (чіпи)',
            placeholder: 'Оберіть країни...',
            options: { multiple: true },
            items: [
              { value: 'ua', text: 'Ukraine' },
              { value: 'us', text: 'United States' },
              { value: 'gb', text: 'United Kingdom' },
              { value: 'de', text: 'Germany' },
              { value: 'fr', text: 'France' },
              { value: 'pl', text: 'Poland' }
            ]
          },
          {
            key: 'selectNativePlain',
            type: 'select',
            label: 'select (native) — searchable=false (plain список)',
            options: { searchable: false, clearable: true },
            items: [
              { value: 'ua', text: 'Ukraine' },
              { value: 'us', text: 'United States' },
              { value: 'gb', text: 'United Kingdom' },
              { value: 'de', text: 'Germany' }
            ]
          },
          {
            key: 'brandColor',
            type: 'color-palette',
            label: 'Brand color (palette + custom)',
            placeholder: '#000000',
            options: {
              palette: ['#0d6efd', '#6610f2', '#6f42c1', '#d63384', '#dc3545', '#fd7e14', '#ffc107', '#198754', '#20c997', '#0dcaf0', '#212529', '#ffffff']
            }
          },
          {
            key: 'brandColorThemed',
            type: 'color-palette',
            label: 'Brand color — themed swatches',
            options: {
              useThemeColors: true,
              themeLabel: 'Theme',
              customLabel: 'Custom',
              palette: ['#0d6efd', '#dc3545', '#198754', '#ffc107']
            }
          },
          {
            key: 'brandColorPaletteOnly',
            type: 'color-palette',
            label: 'Palette only (no custom input)',
            options: {
              showCustom: false,
              palette: ['#000000', '#ffffff', '#f8f9fa', '#212529', '#0d6efd', '#dc3545']
            }
          },
          {
            key: 'heroGradient',
            type: 'gradient',
            label: 'Hero gradient'
          }
        ],
        validation: [
          {
            key: 'username',
            type: 'text',
            label: 'Username',
            required: true,
            validation: {
              required: 'Username is required',
              minLength: { value: 3, message: 'Username must be at least 3 characters' }
            }
          },
          {
            key: 'email',
            type: 'email',
            label: 'Email',
            required: true,
            validation: {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            }
          },
          {
            key: 'age',
            type: 'number',
            label: 'Age',
            required: true,
            validation: {
              required: 'Age is required',
              min: { value: 18, message: 'Must be at least 18 years old' },
              max: { value: 100, message: 'Must be less than 100 years old' }
            }
          },
          {
            key: 'password',
            type: 'password',
            label: 'Password',
            required: true,
            validation: {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
              pattern: {
                value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/,
                message: 'Password must contain at least one uppercase letter, one lowercase letter and one number'
              }
            }
          },
          {
            key: 'confirmPassword',
            type: 'password',
            label: 'Confirm Password',
            required: true,
            validation: {
              required: 'Please confirm your password',
              match: {
                field: 'password',
                message: 'Passwords do not match'
              }
            }
          },
          // ─── Phase 10B: cross-field rules ────────────────────────────────
          {
            key: 'companyName',
            type: 'select',
            label: 'Account type',
            items: [
              { value: 'personal', text: 'Personal' },
              { value: 'business', text: 'Business' }
            ]
          },
          {
            key: 'taxId',
            type: 'text',
            label: 'Tax ID — required when companyName=business (Phase 10B)',
            validation: [
              { name: 'required_if', params: ['companyName', 'business'], message: 'Tax ID required for business accounts' }
            ]
          },
          {
            key: 'startDate',
            type: 'date',
            label: 'Start date'
          },
          {
            key: 'endDate',
            type: 'date',
            label: 'End date — must be after startDate (Phase 10B)',
            validation: [
              { name: 'after', params: ['startDate'], message: 'End must be after start' }
            ]
          }
        ],
        multilang: this.getMultilangSchema(),
        multilangGlobal: this.getMultilangGlobalSchema(),
        conditional: [
          // 1. Legacy primitive (equals)
          { key: 'role', type: 'select', label: 'Role', items: [
            { value: 'admin', text: 'Admin' },
            { value: 'editor', text: 'Editor' },
            { value: 'user', text: 'User' }
          ] },
          {
            key: 'adminNotes',
            type: 'textarea',
            label: 'Admin Notes — visible when role === "admin" (legacy primitive)',
            visible: { role: 'admin' }
          },
          // 2. Operator: greater_than
          { key: 'age', type: 'number', label: 'Age' },
          {
            key: 'adultConfirm',
            type: 'checkbox',
            label: 'I confirm I am over 18 — visible when age > 18 (operator: greater_than)',
            visible: { age: { value: 18, operator: 'greater_than' } }
          },
          // 3. Operator: not_equals
          { key: 'status', type: 'select', label: 'Status', items: [
            { value: 'active', text: 'Active' },
            { value: 'banned', text: 'Banned' },
            { value: 'pending', text: 'Pending' }
          ] },
          {
            key: 'banReason',
            type: 'text',
            label: 'Ban reason — visible when status !== "active" (operator: not_equals)',
            visible: { status: { value: 'active', operator: 'not_equals' } }
          },
          // 4. Operator: not_empty (on array)
          { key: 'tags', type: 'tags', label: 'Tags' },
          {
            key: 'tagsDescription',
            type: 'textarea',
            label: 'Tags description — visible when tags is not_empty',
            visible: { tags: { operator: 'not_empty' } }
          },
          // 5. Multiple fields (AND)
          { key: 'isAdmin', type: 'switch', label: 'Is Admin' },
          { key: 'active', type: 'switch', label: 'Active' },
          {
            key: 'adminPanel',
            type: 'text',
            label: 'Admin panel URL — visible when isAdmin AND active (AND across fields)',
            visible: { isAdmin: true, active: true }
          },
          // ─── Phase 10A: Expression-based visible (string DSL) ─────────────
          {
            key: 'exprDemo',
            type: 'text',
            label: 'Expression demo — visible when role==="admin" && age > 18 (Phase 10A)',
            visible: 'role === "admin" && age > 18'
          },
          {
            key: 'exprDemo2',
            type: 'text',
            label: 'Expression — visible when contains(tags, "vue") || isAdmin',
            visible: 'contains(tags, "vue") || isAdmin'
          }
        ],
        structure: [
          // Columns example at top level
          {
            type: 'columns',
            items: [
              {
                size: 6,
                inputs: [
                  { key: 'firstName', type: 'text', label: 'First Name', placeholder: 'John' }
                ]
              },
              {
                size: 6,
                inputs: [
                  { key: 'lastName', type: 'text', label: 'Last Name', placeholder: 'Doe' }
                ]
              }
            ]
          },
          // Address — keyed Section. Nested under `address` in Structured, dotted in Flatten.
          {
            type: 'section',
            key: 'address',
            label: 'Address (keyed Section — see toggle effect)',
            inputs: [
              {
                type: 'columns',
                items: [
                  { size: 4, inputs: [{ key: 'city', type: 'text', label: 'City', placeholder: 'Kyiv' }] },
                  { size: 4, inputs: [{ key: 'zip', type: 'text', label: 'ZIP Code', placeholder: '01001' }] },
                  {
                    size: 4,
                    inputs: [
                      { key: 'country', type: 'select', label: 'Country', items: [
                        { value: '', text: 'Select...' },
                        { value: 'ua', text: 'Ukraine' },
                        { value: 'us', text: 'USA' },
                        { value: 'gb', text: 'UK' }
                      ] }
                    ]
                  }
                ]
              }
            ]
          },
          // Tabs with all features
          {
            type: 'tabs',
            variant: 'tabs', // or 'pills'
            justify: false,
            fill: false,
            lazyLoad: true,
            fade: true,
            allowAddTab: false,
            maxTabs: 10,
            inputs: [
              {
                key: 'main',
                label: 'Main Tab',
                icon: 'house-fill',
                iconType: 'class',
                badge: 'New',
                inputs: [
                  { key: 'text', type: 'text', label: 'Text Input', placeholder: 'Enter text...' },
                  { key: 'description', type: 'textarea', label: 'Description', options: { rows: 3 } },
                  // Columns inside tab
                  {
                    type: 'columns',
                    items: [
                      {
                        size: 6,
                        inputs: [
                          { key: 'number', type: 'number', label: 'Number', options: { min: 0, max: 100 } }
                        ]
                      },
                      {
                        size: 2,
                        inputs: [
                          { key: 'color', type: 'color', label: 'Color' }
                        ]
                      },
                      {
                        size: 2,
                        inputs: [
                          { key: 'checkbox', type: 'checkbox', label: 'Checkbox' }
                        ]
                      },
                      {
                        size: 2,
                        inputs: [
                          { key: 'switch', type: 'switch', label: 'Switch' }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                key: 'list',
                label: 'List Tab',
                icon: 'list-ul',
                iconType: 'class',
                inputs: [
                  {
                    type: 'list',
                    key: 'items',
                    label: 'Dynamic List (full)',
                    showItemCount: true,
                    allowAdd: true,
                    allowDelete: true,
                    allowSort: true,
                    allowClearAll: true,
                    addButtonText: 'Add Item',
                    emptyText: 'No items yet. Add one!',
                    minItems: 0,
                    maxItems: 10,
                    template: {
                      type: 'columns',
                      items: [
                        {
                          size: 8,
                          inputs: [
                            { key: 'text', type: 'text', label: 'Item Text', value: 'Default text' }
                          ]
                        },
                        {
                          size: 4,
                          inputs: [
                            { key: 'active', type: 'checkbox', label: 'Active', value: true }
                          ]
                        }
                      ]
                    }
                  },
                  // List in COMPACT mode — minimal UI, inline controls
                  {
                    type: 'list',
                    key: 'compactItems',
                    label: 'Compact List (compact: true)',
                    compact: true,
                    allowAdd: true,
                    allowRemove: true,
                    allowReorder: true,
                    addButtonText: 'Add row',
                    emptyText: 'No rows.',
                    template: {
                      type: 'columns',
                      items: [
                        { size: 9, inputs: [{ key: 'text', type: 'text', label: 'Row text' }] },
                        { size: 3, inputs: [{ key: 'active', type: 'checkbox', label: 'Active' }] }
                      ]
                    }
                  },
                  // Native CompactList — HTML5 drag, no external deps
                  {
                    type: 'compact-list',
                    key: 'compactNative',
                    label: 'Native Compact List (HTML5 drag)',
                    canSort: true,
                    allowAdd: true,
                    allowRemove: true,
                    minItems: 1,
                    itemSchema: [
                      {
                        type: 'columns',
                        items: [
                          { size: 9, inputs: [{ key: 'text', type: 'text', label: 'Text' }] },
                          { size: 3, inputs: [{ key: 'active', type: 'checkbox', label: 'Active' }] }
                        ]
                      }
                    ]
                  }
                ]
              },
              {
                key: 'section',
                label: 'Section Tab',
                icon: 'layers',
                iconType: 'class',
                inputs: [
                  // Section WITHOUT key (KEYLESS — children spread to root regardless of mode)
                  {
                    type: 'section',
                    label: 'Collapsible Section (no key — children at root)',
                    collapsible: true,
                    collapsed: false,
                    inputs: [
                      { key: 'sectionText', type: 'text', label: 'Section Input' },
                      { key: 'sectionEmail', type: 'email', label: 'Email' }
                    ]
                  },
                  // Section WITH key — children nested under section.key in Structured mode,
                  // dotted (`profile.bio`/`profile.website`) in Flatten mode
                  {
                    type: 'section',
                    key: 'profile',
                    label: 'Profile Section (keyed — toggle Structured/Flatten to see nesting)',
                    collapsible: true,
                    collapsed: false,
                    inputs: [
                      { key: 'bio', type: 'textarea', label: 'Bio', options: { rows: 2 } },
                      { key: 'website', type: 'text', label: 'Website' }
                    ]
                  },
                  // Switch Section
                  {
                    type: 'switch-section',
                    key: 'enableFeature',
                    label: 'Enable Advanced Features',
                    description: 'Toggle to show/hide advanced options',
                    useCardStyling: true,
                    showDescription: true,
                    inputs: [
                      { key: 'advancedOption1', type: 'text', label: 'Advanced Option 1' },
                      { key: 'advancedOption2', type: 'select', label: 'Advanced Option 2', items: [
                        { value: 'opt1', text: 'Option 1' },
                        { value: 'opt2', text: 'Option 2' }
                      ] }
                    ]
                  },
                  // Accordion (single-open)
                  {
                    type: 'accordion',
                    label: 'FAQ Accordion (single-open)',
                    openFirst: true,
                    inputs: [
                      {
                        key: 'faq1',
                        label: 'Question 1 — How to install?',
                        inputs: [
                          { key: 'answer1', type: 'textarea', label: 'Answer', options: { rows: 2 } }
                        ]
                      },
                      {
                        key: 'faq2',
                        label: 'Question 2 — How to configure?',
                        inputs: [
                          { key: 'answer2', type: 'textarea', label: 'Answer', options: { rows: 2 } }
                        ]
                      },
                      {
                        key: 'faq3',
                        label: 'Question 3 — Troubleshooting',
                        inputs: [
                          { key: 'answer3', type: 'textarea', label: 'Answer', options: { rows: 2 } }
                        ]
                      }
                    ]
                  },
                  // Accordion (multi-open with defaultOpen flags)
                  {
                    type: 'accordion-section',
                    label: 'Settings Accordion (multi-open)',
                    multiple: true,
                    inputs: [
                      {
                        key: 'general',
                        label: 'General Settings',
                        defaultOpen: true,
                        inputs: [
                          { key: 'siteName', type: 'text', label: 'Site Name' },
                          { key: 'siteEmail', type: 'email', label: 'Email' }
                        ]
                      },
                      {
                        key: 'appearance',
                        label: 'Appearance',
                        inputs: [
                          { key: 'theme', type: 'select', label: 'Theme', items: [
                            { value: 'light', text: 'Light' },
                            { value: 'dark', text: 'Dark' }
                          ] }
                        ]
                      }
                    ]
                  }
                ]
              }
            ]
          },
          // ─── Phase 9 demo: Tabs with key+flatten=false (wraps under tabs.key) ──
          // Toggle Structured/Flatten — content of these tabs nests under
          // `userPrefs.{tabKey}.{field}` (Structured) vs flat with prefix (Flatten).
          {
            type: 'tabs',
            key: 'userPrefs',
            flatten: false,
            inputs: [
              {
                key: 'general',
                label: 'General',
                inputs: [
                  { key: 'displayName', type: 'text', label: 'Display Name' },
                  { key: 'language', type: 'select', label: 'Language', items: [
                    { value: 'en', text: 'English' },
                    { value: 'uk', text: 'Українська' }
                  ] }
                ]
              },
              {
                key: 'notifications',
                label: 'Notifications',
                inputs: [
                  { key: 'emailOptIn', type: 'switch', label: 'Email notifications' },
                  { key: 'pushOptIn', type: 'switch', label: 'Push notifications' }
                ]
              }
            ]
          }
        ],
        variants: [
          { key: 'selectSingle', type: 'select', label: 'Select (Single)', items: [
            { value: 'opt1', text: 'Option 1' },
            { value: 'opt2', text: 'Option 2' },
            { value: 'opt3', text: 'Option 3' }
          ] },
          { key: 'selectMultiple', type: 'select', label: 'Select (Multiple)', options: { multiple: true }, items: [
            { value: 'opt1', text: 'Option 1' },
            { value: 'opt2', text: 'Option 2' },
            { value: 'opt3', text: 'Option 3' },
            { value: 'opt4', text: 'Option 4' }
          ] },
          { key: 'selectSearchable', type: 'select', label: 'Select (Searchable)', options: { searchable: true }, items: [
            { value: 'ua', text: 'Ukraine' },
            { value: 'us', text: 'United States' },
            { value: 'gb', text: 'United Kingdom' },
            { value: 'de', text: 'Germany' },
            { value: 'fr', text: 'France' },
            { value: 'pl', text: 'Poland' }
          ] },
          { key: 'fileSingle', type: 'file', label: 'File Upload (Single)' },
          { key: 'fileMultiple', type: 'file', label: 'File Upload (Multiple)', options: { multiple: true } },
          { key: 'dateSingle', type: 'date', label: 'Date (Single)' },
          { key: 'dateRange', type: 'date', label: 'Date (Range)', options: { range: true } },
          { key: 'timeSingle', type: 'time', label: 'Time (Single)' },
          { key: 'timeRange', type: 'time', label: 'Time (Range)', options: { range: true } },
          { key: 'tagsNoOptions', type: 'tags', label: 'Tags (Free Input)' },
          { key: 'tagsWithOptions', type: 'tags', label: 'Tags (With Options)', items: [
            { value: 'vue', text: 'Vue.js' },
            { value: 'react', text: 'React' },
            { value: 'angular', text: 'Angular' }
          ] }
        ]
      };
    }
  },

  async mounted() {
    console.warn('[TestForm] ✅ MOUNTED with formData.basic keys:', Object.keys(this.formData.basic));

    // Mark data as ready for child components
    this.formDataReady = true;

    // Initialize plugins when component is mounted
    await tryInitializePlugins();
    // Force update all child components after plugins are loaded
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

      // Convert structure data when mode changes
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

      // Convert data only in flatten mode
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
        { key: 'fw_body', type: 'textarea', label: 'Body', placeholder: 'Body...', multiLang: true, options: { rows: 4 } }
      ];
    },

    getMultilangSchema() {
      return [
        // MultiLang Section - group of inputs with single language selector
        {
          type: 'multilang-section',
          label: 'Content Translation (Section)',
          languages: ['en', 'uk'],
          defaultLanguage: 'en',
          inputs: [
            { key: 'section_title', type: 'text', label: 'Title', placeholder: 'Enter title...' },
            { key: 'section_description', type: 'textarea', label: 'Description', placeholder: 'Enter description...', options: { rows: 4 } },
            { key: 'section_keywords', type: 'text', label: 'Keywords', placeholder: 'Enter keywords...' }
          ]
        },

        // Individual MultiLang Inputs - each with own language selector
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
      // Merge new data into existing — do not replace the whole object.
      // This ensures data from other columns is not lost.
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

<style src="../styles/native-all.scss" lang="scss"></style>

<style scoped>
.container-fluid {
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
  margin-right: auto;
  margin-left: auto;
}

.card {
  border: 1px solid #dee2e6;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
}

.card-header {
  border-bottom: 1px solid #dee2e6;
  padding: 0.75rem 1rem;
}

.card-body {
  padding: 1rem;
}

pre {
  font-size: 0.875rem;
  max-height: 200px;
  overflow-y: auto;
  border-radius: 0.25rem;
}

.bg-light {
  background-color: #f8f9fa !important;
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
