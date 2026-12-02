import { App } from 'vue';
import EditFormInputs from './components/EditFormInputs.vue';
import { createAdapter } from './adapters';
import { toAdapterKey } from './adapters/components';
import type { InstallOptions } from './types/form';
import {
  EFI_INSTALL_OPTIONS_KEY,
  EFI_INSTALL_UI_ADAPTER_KEY,
  EFI_INSTALL_HTTP_GET_KEY
} from './composables/injectionKeys';

import { inputComponents } from './components/inputComponents';

export { SUPPORTED_UI_ADAPTERS, SUPPORTED_VALIDATION_PROVIDERS } from './types/form';
export type { InstallOptions, InstallDefaults, SupportedUIAdapter, SupportedValidationProvider } from './types/form';

// Default UI adapter, shared by install() and useEditFormInputs so the advertised default cannot drift.
// `native` is plain HTML with nothing to install, so a host that has not chosen still gets a working form.
export const DEFAULT_UI_ADAPTER = 'native';

// isFlatten: true mirrors the fallback in EditFormInputs.vue and in the
// composable's resolveIsFlatten(), so install-level and per-instance defaults agree.
export const defaultInstallOptions: InstallOptions = {
  uiAdapter: DEFAULT_UI_ADAPTER,
  validation: {
    enabled: true
  },
  i18n: {
    locale: 'en'
  },
  defaults: {
    isFlatten: true,
    isMultiLang: false,
    debounceDelay: 500
  },
  componentPrefix: ''
};

function createUIAdapter(options: InstallOptions) {
  if (options.customAdapter) {
    return options.customAdapter;
  }

  // Any spelling of a framework (`bootstrap3`, `bootstrap-vue`, `vuetify`, ...) resolves the way the
  // fields resolve it (toAdapterKey); an unknown or empty name is native.
  switch (toAdapterKey(options.uiAdapter)) {
    case 'bootstrap3':
      return createAdapter('bootstrap-vue3');
    case 'vuetify3':
      return createAdapter('vuetify3');
    case 'tailwind':
      return createAdapter('tailwind');
    default:
      return createAdapter('native');
  }
}

const {
  TextInput,
  SelectInput,
  CheckboxInput,
  RadioInput,
  TextareaInput,
  RangeInput,
  NumberInput,
  DateTimeInput,
  DateInput,
  TimeInput,
  FileInput,
  TagsInput,
  RichTextInput,
  ColorInput,
  SwitchInput,
  ButtonInput,
  MapInput,
  ImageInput,
  CodeInput,
  EditorInput,
  CheckboxGroupInput,
  SpinNumberInput,
  Section,
  Columns,
  List,
  SwitchSection,
  Tabs,
  MultiLangSection,
  CompactList
} = inputComponents;

export function install(app: App, options: InstallOptions = {}) {
  const mergedOptions = { ...defaultInstallOptions, ...options };
  const uiAdapter = createUIAdapter(mergedOptions);

  const componentName = mergedOptions.componentPrefix
    ? `${mergedOptions.componentPrefix}EditFormInputs`
    : 'EditFormInputs';

  app.component(componentName, EditFormInputs);

  // The heavy ones are lazy wrappers (inputComponents.ts): registering them loads nothing.
  app.component('TextInput', TextInput);
  app.component('SelectInput', SelectInput);
  app.component('CheckboxInput', CheckboxInput);
  app.component('CheckBoxInput', CheckboxInput); // legacy spelling
  app.component('RadioInput', RadioInput);
  app.component('TextareaInput', TextareaInput);
  app.component('RangeInput', RangeInput);
  app.component('NumberInput', NumberInput);
  app.component('DateTimeInput', DateTimeInput);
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
  app.component('CheckboxGroupInput', CheckboxGroupInput);
  app.component('CheckBoxGroupInput', CheckboxGroupInput); // legacy spelling
  app.component('SpinNumberInput', SpinNumberInput);

  app.component('Section', Section);
  app.component('Columns', Columns);
  app.component('List', List);
  app.component('SwitchSection', SwitchSection);
  app.component('Tabs', Tabs);
  app.component('MultiLangSection', MultiLangSection);
  app.component('CompactList', CompactList);

  app.provide(EFI_INSTALL_OPTIONS_KEY, mergedOptions);
  app.provide(EFI_INSTALL_UI_ADAPTER_KEY, uiAdapter);
  if (mergedOptions.httpGet) {
    app.provide(EFI_INSTALL_HTTP_GET_KEY, mergedOptions.httpGet);
  }

  // Global properties (for backward compatibility)
  app.config.globalProperties.$editFormInputsOptions = mergedOptions;
  app.config.globalProperties.$editFormInputsUIAdapter = uiAdapter;
}
