import type { UIAdapter } from '../adapters/base/UIAdapter';
import type { OptionsSource } from '../utils/optionsSource';
import type { HttpPostFn, UploadFn } from '../utils/upload';

export interface FormDataState {
  basic: {
    text: string;
    number: number;
    email: string;
    password: string;
    textarea: string;
    select: string;
    radio: string;
    checkbox: boolean;
    time: string;
    date: string;
    [key: string]: string | number | boolean;
  };
  complex: {
    personal: {
      name: string;
      email: string;
      age: number;
    };
    address: {
      street: string;
      city: string;
      country: string;
    };
    preferences: {
      notifications: boolean;
      theme: string;
    };
  };
  validation: {
    username: string;
    email: string;
    age: string | number;
    password: string;
    confirmPassword: string;
  };
  special: {
    tags: string[];
    richText: string;
    map: { lat: number; lng: number };
    autocomplete: string;
    multiselect: string[];
    phone: string;
    currency: number;
    rating: number;
    color: string;
    switch: boolean;
    dateRange: { start: string; end: string };
    timeRange: { start: string; end: string };
    slider: [number, number];
    editor: string;
    fileUpload: File | null;
    imageUpload: File | null;
    repeater: Array<{ name: string; value: string }>;
  };
}

export type FormType = keyof FormDataState;

export interface FormError {
  type: 'update' | 'submit';
  formType: FormType;
  error: string;
}

/**
 * UI adapters the `install()` option `uiAdapter` accepts.
 * Only names that `src/adapters` actually implements (see createUIAdapter in src/install.ts).
 */
export const SUPPORTED_UI_ADAPTERS = ['native', 'bootstrap-vue', 'vuetify', 'tailwind'] as const;

/**
 * Validation providers the package ships.
 * `InstallOptions.validation` keeps `enabled` (read by validationController);
 * the provider choice is not an option the package reads, so only vee-validate is named.
 */
export const SUPPORTED_VALIDATION_PROVIDERS = ['vee-validate'] as const;

export type SupportedUIAdapter = (typeof SUPPORTED_UI_ADAPTERS)[number];
export type SupportedValidationProvider = (typeof SUPPORTED_VALIDATION_PROVIDERS)[number];

// Global component defaults applied by install() when the app does not pass its own.
// isFlatten defaults to true — the same fallback EditFormInputs.vue and
// useEditFormInputs (resolveIsFlatten) apply when the option is absent.
export interface InstallDefaults {
  isFlatten?: boolean;
  isMultiLang?: boolean;
  debounceDelay?: number;
}

// Options accepted by install(app, options).
// The package reads uiAdapter, customAdapter, validation.enabled, componentPrefix
// and httpGet itself. i18n and defaults are not read anywhere in the package; they
// are passed on to consumers via the 'vueEditFormInputsOptions' injection (and the
// $editFormInputsOptions global property). The effective isFlatten fallback (true)
// is still resolved per component (resolveIsFlatten / EditFormInputs.vue).
export interface InstallOptions {
  // UI adapter, default 'native' (plain HTML): 'bootstrap-vue' is the bootstrap-vue-next adapter, 'vuetify' is Vuetify 3.
  uiAdapter?: SupportedUIAdapter;

  customAdapter?: UIAdapter;

  // Validation: `enabled` gates validateInputs(); `provider` has no implementation
  // behind it, so it is not part of the options.
  validation?: {
    enabled?: boolean;
  };

  i18n?: {
    locale?: string;
    messages?: Record<string, any>;
  };

  defaults?: InstallDefaults;

  componentPrefix?: string;

  // Injectable HTTP GET for remote select options (optionsSource.url, searchUrl, data_urls).
  // Signature: (url, params, opts?: { signal }) => Promise<any>; the response goes through optionsSource.extract.
  // Example with axios: (url, params) => axios.get(url, { params }).then(r => r.data)
  // Defaults to native fetch when not provided.
  httpGet?: (url: string, params: Record<string, any>, opts?: { signal?: AbortSignal }) => Promise<any>;

  // App-level mapping of remote options (extract / value / text); a field or a form overrides it. See OptionsSource.
  optionsSource?: Pick<OptionsSource, 'extract' | 'value' | 'text' | 'queryParam' | 'debounce'>;

  // Upload contract: upload(file, { field, onProgress, signal }) => Promise<{ url } | string>. Replaces the default upload of image / file fields.
  upload?: UploadFn;

  // The default upload (used without `upload`): endpoint (default '/api/upload'), headers, and the POST client of the host.
  uploadUrl?: string;
  uploadHeaders?: Record<string, string> | (() => Record<string, string>);
  // (url, body, { headers, signal, onProgress }) => Promise<data>: auth tokens, interceptors. Also used by useHttp().post.
  httpPost?: HttpPostFn;
}
