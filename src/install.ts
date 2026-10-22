import { App } from 'vue';
// `isVue2` is a vue-demi export, not a Vue one: Vue 3 has no such name, and importing it from
// 'vue' was a build error the moment this file was bundled — which it never was, because
// nothing imported it. The package's own compat module is where that question is answered.
import { isVue2 } from './utils/vue-compat';
import EditFormInputs from './components/EditFormInputs.vue';
import { createAdapter } from './adapters';

// Input component imports
import TextInput from './components/inputs/text/index.vue';
import SelectInput from './components/inputs/select/index.vue';
import CheckboxInput from './components/inputs/checkbox/index.vue';
import RadioInput from './components/inputs/radio/index.vue';
import TextareaInput from './components/inputs/textarea/index.vue';
import RangeInput from './components/inputs/range/index.vue';
import NumberInput from './components/inputs/number/index.vue';
import DateInput from './components/inputs/date/index.vue';
import TimeInput from './components/inputs/time/index.vue';
import FileInput from './components/inputs/file/index.vue';
import TagsInput from './components/inputs/tags/index.vue';
import RichTextInput from './components/inputs/rich-text/index.vue';
import ColorInput from './components/inputs/color/index.vue';
import SwitchInput from './components/inputs/switch/index.vue';
import ButtonInput from './components/inputs/button/index.vue';
import MapInput from './components/inputs/map/index.vue';
import ImageInput from './components/inputs/image/index.vue';
import CodeInput from './components/inputs/code/index.vue';
import EditorInput from './components/inputs/editor/index.vue';
import CheckboxGroupInput from './components/inputs/checkbox-group/index.vue';
import SpinNumberInput from './components/inputs/spin-number/index.vue';

// Structure component imports
import Section from './components/structure/Section/index.vue';
import Columns from './components/structure/Columns.vue';
import List from './components/structure/List/index.vue';
import SwitchSection from './components/structure/SwitchSection.vue';
import Tabs from './components/structure/Tabs/index.vue';
import MultiLangSection from './components/structure/MultiLangSection/index.vue';
import CompactList from './components/structure/CompactList/index.vue';

// Plugin options type
export interface VueEditFormInputsOptions {
  // UI adapter (bootstrap-vue, element-ui, vuetify, etc.)
  uiAdapter?: 'bootstrap-vue' | 'element-ui' | 'vuetify' | 'quasar' | 'custom' | 'tailwind'

  // Custom UI adapter
  customAdapter?: any

  // Global validation settings
  validation?: {
    enabled?: boolean
    provider?: 'vee-validate' | 'custom'
  }

  // Global i18n settings
  i18n?: {
    locale?: string
    messages?: Record<string, any>
  }

  // Global component defaults
  defaults?: {
    isFlatten?: boolean
    isMultiLang?: boolean
    debounceDelay?: number
  }

  // Component name prefix
  componentPrefix?: string

  // Injectable HTTP GET for select data_urls.
  // Signature: (url: string, params: Record<string, any>) => Promise<any>
  // Example with axios: (url, params) => axios.get(url, { params }).then(r => r.data)
  // Defaults to native fetch when not provided.
  httpGet?: (url: string, params: Record<string, any>) => Promise<any>
}

// Default options
const defaultOptions: VueEditFormInputsOptions = {
  uiAdapter: 'bootstrap-vue',
  validation: {
    enabled: true,
    provider: 'vee-validate'
  },
  i18n: {
    locale: 'en'
  },
  defaults: {
    isFlatten: false,
    isMultiLang: false,
    debounceDelay: 500
  },
  componentPrefix: ''
};

// Create UI adapter from options
function createUIAdapter(options: VueEditFormInputsOptions) {
  if (options.customAdapter) {
    return options.customAdapter;
  }

  switch (options.uiAdapter) {
    case 'tailwind':
      return createAdapter('tailwind');
    case 'vuetify':
      return createAdapter('vuetify');
    case 'bootstrap-vue':
    default:
      return createAdapter(isVue2 ? 'bootstrap-vue2' : 'bootstrap-vue3');
  }
}

// Vue 3 install function
export function install(app: App, options: VueEditFormInputsOptions = {}) {
  const mergedOptions = { ...defaultOptions, ...options };
  const uiAdapter = createUIAdapter(mergedOptions);

  // Register main component
  const componentName = mergedOptions.componentPrefix
    ? `${mergedOptions.componentPrefix}EditFormInputs`
    : 'EditFormInputs';

  app.component(componentName, EditFormInputs);

  // Register input components
  app.component('TextInput', TextInput);
  app.component('SelectInput', SelectInput);
  app.component('CheckBoxInput', CheckboxInput);
  app.component('RadioInput', RadioInput);
  app.component('TextareaInput', TextareaInput);
  app.component('RangeInput', RangeInput);
  app.component('NumberInput', NumberInput);
  app.component('DateTimeInput', DateInput); // DateInput handles DateTimeInput as well
  app.component('DateInput', DateInput);
  app.component('TimeInput', TimeInput);
  app.component('FileInput', FileInput);
  app.component('TagsInput', TagsInput);
  app.component('RichTextInput', RichTextInput);
  app.component('ColorInput', ColorInput);
  app.component('SwitchInput', SwitchInput);
  app.component('ButtonInput', ButtonInput);
  app.component('MapInput', MapInput);
  app.component('ImageInput', ImageInput);
  app.component('CodeInput', CodeInput);
  app.component('EditorInput', EditorInput);
  app.component('CheckBoxGroupInput', CheckboxGroupInput);
  app.component('SpinNumberInput', SpinNumberInput);

  // Register structure components
  app.component('Section', Section);
  app.component('Columns', Columns);
  app.component('List', List);
  app.component('SwitchSection', SwitchSection);
  app.component('Tabs', Tabs);
  app.component('CompactList', CompactList);

  // Provide global options via provide/inject
  app.provide('vueEditFormInputsOptions', mergedOptions);
  app.provide('vueEditFormInputsUIAdapter', uiAdapter);
  if (mergedOptions.httpGet) {
    app.provide('vueEditFormInputsHttpGet', mergedOptions.httpGet);
  }

  // Global properties (for backward compatibility)
  app.config.globalProperties.$editFormInputsOptions = mergedOptions;
  app.config.globalProperties.$editFormInputsUIAdapter = uiAdapter;
}

// Vue 2 install function
export function installVue2(Vue: any, options: VueEditFormInputsOptions = {}) {
  const mergedOptions = { ...defaultOptions, ...options };
  const uiAdapter = createUIAdapter(mergedOptions);

  // Register main component
  const componentName = mergedOptions.componentPrefix
    ? `${mergedOptions.componentPrefix}EditFormInputs`
    : 'EditFormInputs';

  Vue.component(componentName, EditFormInputs);

  // Register input components
  Vue.component('TextInput', TextInput);
  Vue.component('SelectInput', SelectInput);
  Vue.component('CheckBoxInput', CheckboxInput);
  Vue.component('RadioInput', RadioInput);
  Vue.component('TextareaInput', TextareaInput);
  Vue.component('RangeInput', RangeInput);
  Vue.component('NumberInput', NumberInput);
  Vue.component('DateTimeInput', DateInput);
  Vue.component('DateInput', DateInput);
  Vue.component('TimeInput', TimeInput);
  Vue.component('FileInput', FileInput);
  Vue.component('TagsInput', TagsInput);
  Vue.component('RichTextInput', RichTextInput);
  Vue.component('ColorInput', ColorInput);
  Vue.component('SwitchInput', SwitchInput);
  Vue.component('ButtonInput', ButtonInput);
  Vue.component('MapInput', MapInput);
  Vue.component('ImageInput', ImageInput);
  Vue.component('CodeInput', CodeInput);
  Vue.component('EditorInput', EditorInput);
  Vue.component('CheckBoxGroupInput', CheckboxGroupInput);
  Vue.component('SpinNumberInput', SpinNumberInput);

  // Register structure components
  Vue.component('Section', Section);
  Vue.component('Columns', Columns);
  Vue.component('List', List);
  Vue.component('SwitchSection', SwitchSection);
  Vue.component('Tabs', Tabs);
  Vue.component('MultiLangSection', MultiLangSection);
  Vue.component('CompactList', CompactList);

  // Global mixin to provide options and httpGet to all components via provide/inject
  Vue.mixin({
    provide() {
      const provided: Record<string, any> = {};

      if (mergedOptions.httpGet) {
        provided['vueEditFormInputsHttpGet'] = mergedOptions.httpGet;
      }

      return provided;
    },
    beforeCreate() {
      this.$options.editFormInputsOptions = mergedOptions;
      this.$options.editFormInputsUIAdapter = uiAdapter;
    }
  });
}
