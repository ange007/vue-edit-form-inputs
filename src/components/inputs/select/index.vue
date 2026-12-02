<template>
  <div @change.capture="keepReadonlyValue">
    <component
      :is="adapterComponent"
      v-if="adapterComponent"
      :id="inputId"
      :aria-describedby="ariaDescribedby"
      :model-value="modelValue"
      :options="resolvedItems"
      :items="adapterTakesItems ? resolvedItems : undefined"
      :multiple="multiple"
      :searchable="searchable"
      :clearable="clearable"
      :no-options-text="resolvedNoOptionsText"
      :current-language="currentLanguage"
      :adapter="adapter"
      :disabled="disabled"
      :required="required"
      :placeholder="placeholder"
      :error-message="errorMessage"
      :label-id="isCombobox ? labelId : null"
      :aria-labelledby="isCombobox ? ariaLabelledby : null"
      :server-filter="queryMode ? true : undefined"
      :aria-readonly="readonly ? 'true' : undefined"
      @update:modelValue="handleInput"
      @change="handleChange"
      @search="handleSearch"
      @blur="handleBlur"
      @load-data="handleLoadData"
    />

    <div v-if="loading" class="select-loading">Loading...</div>
  </div>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import NativeSelectInput from './adapters/native.vue';
import { withoutLeakedAttrs } from '../../../adapters/lazyAdapter';
import { lazyComponent } from '../../../utils/lazyComponent';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';
import { useUiI18n } from '../../../composables/useUiI18n';
import { EFI_INSTALL_OPTIONS_KEY } from '../../../composables/injectionKeys';
import {
  optionsFromResponse,
  requestOptions,
  mappingOnly,
  resolveOptionsSource,
  type HttpGetFn,
  type OptionsSource
} from '../../../utils/optionsSource';

// The native select takes `options` but not the other adapter-only attrs this input hands every adapter.
const NativeSelect = withoutLeakedAttrs(NativeSelectInput);
// Loaded when the field turns into a combobox, so a plain select does not carry it.
const ComboboxInput = lazyComponent(() => import('../select-search/index.vue'));

type SelectValue = string | number | boolean | null | undefined;
type SelectOption = { value: SelectValue; text: string; disabled?: boolean };

export default defineComponent({
  name: 'SelectInput',

  components: {
    ComboboxInput,
    NativeSelectInput
  },

  setup() {
    return { i18n: useUiI18n() };
  },

  props: {
    ...baseInputProps,
    // UI-chrome locale (the form's i18n): `options` carries the form locale when
    // rendered inside <edit-form-inputs>.
    locale: {
      type: String,
      default: undefined
    },
    options: {
      type: Object as PropType<Record<string, any>>,
      default: () => ({})
    },
    items: {
      type: Array as PropType<SelectOption[]>,
      default: () => []
    },
    multiple: {
      type: Boolean,
      default: false
    },
    searchable: {
      type: Boolean,
      default: false
    },
    clearable: {
      type: Boolean,
      default: false
    },
    noOptionsText: {
      type: String,
      default: ''
    },
    searchUrl: {
      type: String,
      default: ''
    },
    searchParams: {
      type: Object,
      default: () => ({})
    },
    // { targetFieldKey: '/api/url' } — when this select's value changes, fetch options
    // for each target field from the given URL, passing { [fieldKey]: value } as query params.
    dataUrls: {
      type: Object,
      default: () => ({})
    },
    fieldKey: {
      type: String,
      default: ''
    },
    // Form-level params (e.g. { company_id }) merged into every dependent
    // dataUrls fetch — some endpoints (work-tasks/data/workers) require them
    // alongside the trigger field's value.
    requestParams: {
      type: Object,
      default: () => ({})
    },
    // Injectable HTTP GET function: (url: string, params: object) => Promise<any>
    // Defaults to native fetch. Pass your API client (e.g. axios.get) to use auth/interceptors.
    httpGet: {
      type: Function,
      default: null
    },
    debounceDelay: {
      type: Number,
      default: 350
    },
    // Where the options come from and how a response becomes { value, text }: see utils/optionsSource.
    // `searchUrl` / `searchParams` / `dataUrls` / `httpGet` stay as aliases of its url / params.
    optionsSource: {
      type: Object as PropType<OptionsSource>,
      default: null
    },
    // The form-level `options.optionsSource` (mapping keys only), set by the form for select fields.
    formOptionsSource: {
      type: Object as PropType<OptionsSource>,
      default: null
    },
    dir: {
      type: String,
      default: 'ltr',
      validator: (value: string) => ['ltr', 'rtl'].includes(value)
    },
    currentLanguage: {
      type: String,
      default: null
    },
    labelId: {
      type: String,
      default: ''
    },
    // explicit aria-labelledby target for the combobox trigger; wins over labelId
    ariaLabelledby: {
      type: String,
      default: ''
    }
  },

  emits: ['update:modelValue', 'change', 'search', 'blur', 'focus', 'error', 'load-data'],

  inject: {
    _globalHttpGet: { from: 'vueEditFormInputsHttpGet', default: null },
    _installOptions: { from: EFI_INSTALL_OPTIONS_KEY, default: null }
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      remoteOptions: [] as SelectOption[],
      // Every option loaded so far by value, so the chosen one keeps its text after the list changes.
      knownOptions: {} as Record<string, SelectOption>,
      loading: false,
      requestCounter: 0,
      dataCounter: 0
    };
  },

  computed: {
    resolvedNoOptionsText(): string {
      return (
        this.noOptionsText || this.i18n.t('select.noOptions', [], this.locale || this.options?.locale || undefined)
      );
    },
    isCombobox() {
      return Boolean(this.multiple || this.searchable || this.clearable);
    },
    // Only the combobox and the vuetify3 select declare `items` (the others read `options`); to the rest it
    // would fall through onto the control as `items="[object Object]"`. Adapter components load lazily, so
    // their props cannot be inspected here.
    adapterTakesItems(): boolean {
      return this.isCombobox || this.adapter === 'vuetify3';
    },
    adapterComponent() {
      if (this.isCombobox) {
        return ComboboxInput;
      }

      return resolveAdapterComponent('select', this.adapter, NativeSelect);
    },
    // The field's own source: `optionsSource` plus the old keys as aliases (searchUrl -> url, searchParams -> params).
    fieldSource(): OptionsSource {
      const own = (this.optionsSource || {}) as OptionsSource;
      const params = own.params ?? (this.searchParams as Record<string, any>);

      return { ...own, url: own.url || this.searchUrl || undefined, params };
    },
    // url / fetch given explicitly through `optionsSource` (not only the old searchUrl): the typed query is sent.
    explicitSource(): boolean {
      const own = (this.optionsSource || {}) as OptionsSource;

      return Boolean(own.url || own.fetch);
    },
    // Install layer < form layer < field: the first two carry mapping keys only.
    effectiveSource(): OptionsSource {
      const install = (this as any)._installOptions?.optionsSource as OptionsSource | undefined;

      return resolveOptionsSource([mappingOnly(install), mappingOnly(this.formOptionsSource), this.fieldSource]);
    },
    remoteEnabled(): boolean {
      return Boolean(this.fieldSource.url || this.fieldSource.fetch);
    },
    queryMode(): boolean {
      return this.explicitSource && this.searchable;
    },
    remoteKey(): string {
      const own = this.fieldSource;

      return JSON.stringify([own.url || '', own.params || {}, typeof own.fetch === 'function']);
    },
    resolvedItems(): SelectOption[] {
      if (this.remoteEnabled) {
        if (!this.queryMode) {
          return this.remoteOptions;
        }

        // Keep the chosen option(s) listed when the typed query narrowed the list past them.
        const chosen = Array.isArray(this.modelValue) ? this.modelValue : [this.modelValue];
        const listed = new Set(this.remoteOptions.map(o => String(o.value)));
        const extra = chosen
          .filter(v => v !== null && v !== undefined && v !== '' && !listed.has(String(v)))
          .map(v => this.knownOptions[String(v)])
          .filter(Boolean);

        return extra.length ? [...extra, ...this.remoteOptions] : this.remoteOptions;
      }

      return this.items as SelectOption[];
    }
  },

  watch: {
    modelValue(newValue: any) {
      this.fetchDataUrls(newValue);
    },

    // url, params or the presence of a loader changed: load again (the typed query starts over).
    remoteKey() {
      (this as any)._efiQuery = '';
      this.fetchRemoteOptions();
    }
  },

  created() {
    // Not reactive on purpose: the pending request's controller and the debounce timer.
    (this as any)._efiController = null;
    (this as any)._efiDataController = null;
    (this as any)._efiTimer = null;
    (this as any)._efiQuery = '';
  },

  beforeUnmount() {
    clearTimeout((this as any)._efiTimer);
    (this as any)._efiController?.abort();
    (this as any)._efiDataController?.abort();
  },

  mounted() {
    // On EDIT the select mounts already holding a value, so the `modelValue` watch (no `immediate`) never fires and
    // dependent fields' options (dataUrls) would not load: fire once on mount. fetchDataUrls no-ops when empty.
    if (this.modelValue !== '' && this.modelValue !== null && this.modelValue !== undefined) {
      this.fetchDataUrls(this.modelValue);
    }

    if (this.remoteEnabled) {
      this.fetchRemoteOptions();
    }
  },

  methods: {
    // A readonly select ignores the edit (handleInput / handleChange), but the browser has already switched the
    // <select> to the picked option and the model, unchanged, never re-renders it. Stop the native change event
    // before the adapter sees it and put the displayed option(s) back to the model. The control stays enabled:
    // focusable, announced through aria-readonly.
    keepReadonlyValue(event: Event) {
      const select = event.target as HTMLSelectElement | null;

      if (!this.readonly || !select || select.tagName !== 'SELECT') {
        return;
      }

      event.stopPropagation();

      const chosen = (Array.isArray(this.modelValue) ? this.modelValue : [this.modelValue])
        .filter(v => v !== null && v !== undefined && v !== '')
        .map(v => String(v));
      let any = false;

      Array.from(select.options).forEach(option => {
        const own = String((option as any)._value ?? option.value);
        const selected = chosen.includes(own);

        option.selected = selected;
        any = any || selected;
      });

      if (!any && !select.multiple) {
        select.selectedIndex = -1;
      }
    },

    handleInput(value: any) {
      if (this.readonly) {
        return;
      }

      // No `input` event: it duplicated `update:modelValue` (EFI listens only to the latter), so one
      // keystroke would trigger two parent listeners.
      this.$emit('update:modelValue', value);
    },

    handleChange(value: any) {
      if (this.readonly) {
        return;
      }

      this.$emit('change', value);
    },

    handleSearch(params: any) {
      this.$emit('search', params);

      if (this.queryMode && typeof params === 'string') {
        this.scheduleQuery(params);
      }
    },

    handleBlur() {
      this.$emit('blur');
    },

    handleLoadData(payload: any) {
      this.$emit('load-data', payload);
    },

    // The host's loader: prop httpGet > injected global httpGet > native fetch (null).
    resolveHttpFn(): HttpGetFn | null {
      return typeof this.httpGet === 'function'
        ? (this.httpGet as HttpGetFn)
        : typeof (this as any)._globalHttpGet === 'function'
          ? (this as any)._globalHttpGet
          : null;
    },

    scheduleQuery(query: string) {
      (this as any)._efiQuery = query;
      clearTimeout((this as any)._efiTimer);
      const delay = this.effectiveSource.debounce ?? this.debounceDelay;

      (this as any)._efiTimer = setTimeout(() => this.fetchRemoteOptions(query), delay);
    },

    async fetchRemoteOptions(query?: string) {
      const source = this.effectiveSource;

      (this as any)._efiController?.abort();

      if (!this.remoteEnabled) {
        this.requestCounter++;
        this.loading = false;
        this.remoteOptions = [];

        return;
      }

      const typed = query ?? (this as any)._efiQuery ?? '';
      const requestId = ++this.requestCounter;
      const controller = new AbortController();

      (this as any)._efiController = controller;
      this.loading = true;

      try {
        const response = await requestOptions(source, {
          query: this.queryMode ? typed : '',
          httpFn: this.resolveHttpFn(),
          signal: controller.signal,
          field: this.fieldKey || this.name,
          signalToHttp: this.explicitSource
        });

        // Only apply the result if this request is still the latest one.
        if (requestId !== this.requestCounter || controller.signal.aborted) {
          return;
        }

        const options = optionsFromResponse(source, response);
        const known = { ...this.knownOptions };

        options.forEach(o => {
          known[String(o.value)] = o as SelectOption;
        });
        this.knownOptions = known;
        this.remoteOptions = options as SelectOption[];
      } catch (e) {
        // Network or parse error — render no options, do not crash.
        if (requestId === this.requestCounter) {
          this.remoteOptions = [];
        }
      } finally {
        if (requestId === this.requestCounter) {
          this.loading = false;
        }
      }
    },

    async fetchDataUrls(value: any) {
      const dataUrls = this.dataUrls as Record<string, string>;

      if (!dataUrls || Object.keys(dataUrls).length === 0) {
        return;
      }

      if (value === null || value === undefined || value === '') {
        return;
      }

      const inputKey = this.fieldKey || this.name || 'value';
      // Merge the form's requestParams (e.g. company_id) — required by some
      // dependent endpoints in addition to the trigger field's value.
      const params = { ...(this.requestParams || {}), [inputKey]: value };
      const httpFn = this.resolveHttpFn();
      const mapping = mappingOnly(this.effectiveSource);

      (this as any)._efiDataController?.abort();
      const controller = new AbortController();
      const dataId = ++this.dataCounter;

      (this as any)._efiDataController = controller;

      for (const [targetKey, url] of Object.entries(dataUrls)) {
        try {
          const target = { ...mapping, url, params };
          const response = await requestOptions(target, {
            httpFn,
            signal: controller.signal,
            field: targetKey
          });

          if (dataId !== this.dataCounter) {
            return;
          }

          this.$emit('load-data', { targetKey, options: optionsFromResponse(target, response) });
        } catch (e) {}
      }
    }
  }
});
</script>
