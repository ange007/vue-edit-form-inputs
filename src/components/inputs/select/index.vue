<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :model-value="modelValue"
    :options="items"
    :items="items"
    :multiple="multiple"
    :searchable="searchable"
    :clearable="clearable"
    :no-options-text="noOptionsText"
    :current-language="currentLanguage"
    :adapter="adapter"
    :disabled="disabled"
    :required="required"
    :placeholder="placeholder"
    :error-message="errorMessage"
    @update:modelValue="handleInput"
    @change="handleChange"
    @search="handleSearch"
    @blur="handleBlur"
    @load-data="handleLoadData"
  />
</template>

<script lang="ts">
import { defineComponent, defineAsyncComponent, inject, type PropType } from 'vue';
import ComboboxInput from '../select-search/index.vue';
const BootstrapSelectInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue.vue'));
const VuetifySelectInput = defineAsyncComponent(() => import('./adapters/vuetify.vue'));
import NativeSelectInput from './adapters/native.vue';
const TailwindSelectInput = defineAsyncComponent(() => import('./adapters/tailwind.vue'));
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

// bootstrap-vue-next / Vuetify 3 adapters import the REAL framework packages (incl. their CSS
// side-effect imports). Loading them lazily keeps them out of the bundle/test-collection graph
// entirely for hosts that never select these adapters — a static top-level import would force
// every consumer of this input to pull in both frameworks' runtime + CSS regardless of use.
const Bootstrap3SelectInput = defineAsyncComponent(() => import('./adapters/bootstrap-vue3.vue'));
const Vuetify3SelectInput = defineAsyncComponent(() => import('./adapters/vuetify3.vue'));

type SelectValue = string | number | boolean | null | undefined;
type SelectOption = { value: SelectValue; text: string; disabled?: boolean };

export default defineComponent({
  name: 'SelectInput',

  components: {
    ComboboxInput,
    BootstrapSelectInput,
    Bootstrap3SelectInput,
    VuetifySelectInput,
    Vuetify3SelectInput,
    NativeSelectInput,
    TailwindSelectInput
  },

  props: {
    ...baseInputProps,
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
      default: 'No options available'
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
    dir: {
      type: String,
      default: 'ltr',
      validator: (value: string) => ['ltr', 'rtl'].includes(value)
    },
    currentLanguage: {
      type: String,
      default: null
    }
  },

  emits: ['update:modelValue', 'change', 'search', 'blur', 'input', 'focus', 'error', 'load-data'],

  inject: {
    // Global httpGet from Vue.use(VueEditFormInputs, { httpGet: ... })
    _globalHttpGet: { from: 'vueEditFormInputsHttpGet', default: null }
  },

  data() {
    return {
      inputId: this.id || generateInputId(),
      availableAdapters: {
        native: NativeSelectInput,
        bootstrap: BootstrapSelectInput,
        bootstrap3: Bootstrap3SelectInput,
        vuetify: VuetifySelectInput,
        vuetify3: Vuetify3SelectInput,
        tailwind: TailwindSelectInput
      }
    };
  },

  computed: {
    adapterComponent() {
      if (this.multiple || this.searchable || this.clearable) {
        return ComboboxInput;
      }

      const adapters = this.availableAdapters;

      return adapters[this.adapter as keyof typeof adapters] || NativeSelectInput;
    }
  },

  watch: {
    modelValue(newValue: any) {
      this.fetchDataUrls(newValue);
    }
  },

  mounted() {
    // On EDIT the select can mount already holding a value (the loaded record's
    // value arrives with the initial data, e.g. worker_group_id), so the
    // `modelValue` watch — which has no `immediate` — never fires, and any
    // dependent field's options (dataUrls) would never load. Fire once on mount
    // for a pre-populated value. fetchDataUrls no-ops when value/dataUrls empty.
    if (this.modelValue !== '' && this.modelValue !== null && this.modelValue !== undefined) {
      this.fetchDataUrls(this.modelValue);
    }
  },

  methods: {
    handleInput(value: any) {
      this.$emit('update:modelValue', value);
      this.$emit('input', value);
    },

    handleChange(value: any) {
      this.$emit('change', value);
    },

    handleNativeChange(event: Event) {
      const target = event.target as HTMLSelectElement;

      if (this.multiple) {
        const values = Array.from(target.selectedOptions).map((opt: HTMLOptionElement) => opt.value);

        this.handleInput(values);
        this.handleChange(values);
      } else {
        const value = target.value || null;

        this.handleInput(value);
        this.handleChange(value);
      }
    },

    handleSearch(params: any) {
      this.$emit('search', params);
    },

    handleBlur() {
      this.$emit('blur');
    },

    handleLoadData(payload: any) {
      this.$emit('load-data', payload);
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

      // Priority: prop httpGet > injected global httpGet > native fetch
      const httpFn: ((url: string, p: any) => Promise<any>) | null =
        typeof this.httpGet === 'function'
          ? this.httpGet
          : typeof (this as any)._globalHttpGet === 'function'
            ? (this as any)._globalHttpGet
            : null;

      for (const [targetKey, url] of Object.entries(dataUrls)) {
        try {
          let json: any;

          if (httpFn) {
            json = await httpFn(url, params);
          } else {
            // Fallback: native fetch (include requestParams too)
            const qs = new URLSearchParams();

            Object.entries(params).forEach(([k, v]) => qs.set(k, String(v)));
            const response = await fetch(`${url}?${qs.toString()}`);

            if (!response.ok) {
continue;
}

            json = await response.json();
          }

          const options = json?.data?.data ?? json?.data ?? json ?? [];

          this.$emit('load-data', { targetKey, options });
        } catch (e) {
          // Network or parse error — silently skip
        }
      }
    }
  }
});
</script>
