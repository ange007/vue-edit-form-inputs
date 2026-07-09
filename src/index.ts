import { App } from 'vue-demi';
import EditFormInputs from './components/EditFormInputs.vue';

// Main component export
export { default as EditFormInputs } from './components/EditFormInputs.vue';

// Input component exports (excludes deprecated `InputType` alias from `components/inputs/index.ts`
// to avoid collision with the canonical union exported below from `./types/input-types`).
export {
  TextInput,
  TextareaInput,
  CheckboxInput,
  SelectInput,
  RadioInput,
  NumberInput,
  RangeInput,
  DateInput,
  TimeInput,
  FileInput,
  TagsInput,
  RichTextInput,
  ColorInput,
  ColorPaletteInput,
  GradientInput,
  SwitchInput,
  ButtonInput,
  MapInput,
  ImageInput,
  CodeInput,
  EditorInput,
  CheckboxGroupInput,
  SpinNumberInput,
  INPUT_TYPES
} from './components/inputs';
export type { InputComponentMap, SelectOption } from './components/inputs';

// Structure component exports
export * from './components/structure';

// Core system exports
export { SchemaParser } from './core/SchemaParser';
export { InputFactory } from './core/InputFactory';
export { FormStore } from './core/FormStore';
export { ValidationEngine } from './core/ValidationEngine';
export { pluginRegistry, createPluginRegistry } from './core/PluginRegistry';

// Gradient helpers
export {
  gradientToCss,
  normalizeGradient,
  isGradientValue,
  DEFAULT_GRADIENT
} from './components/inputs/gradient/utils';
export type { GradientValue, GradientStop } from './components/inputs/gradient/utils';

// Builder exports
export { EditFormInputsBuilder } from './builders/EditFormInputsBuilder';
export { InputBuilder } from './builders/InputBuilder';
export { SchemaBuilder } from './builders/SchemaBuilder';

// Composable exports
export {
  useEditFormInputs,
  getGlobalEditFormInputs,
  resetGlobalEditFormInputs,
  useUIAdapter,
  provideUIAdapter,
  useAdapterComponent,
  useAdapterClasses
} from './composables';

// i18n composables (UI strings + validation messages)
export { useFormI18n, BUILTIN_VALIDATION_MESSAGES } from './composables/useFormI18n';
export type { FormI18nOptions, FormI18nApi, LocaleCode, MessageMap } from './composables/useFormI18n';

// HTTP + multi-lang composables (used by plugin authors, e.g. select-search/rich-editor plugins)
export { useHttp, debounce } from './composables/useHttp';
export { useMultiLang } from './composables/useMultiLang';
export { useUiI18n, EFI_I18N_INJECTION_KEY } from './composables/useUiI18n';

// Type exports (avoid re-exporting InputType from components/inputs which conflicts with types/input-types)
export type {
  DeepLevel,
  InputKey,
  InputValue,
  ValidationRule,
  ValidationResult,
  ComponentOptions
} from './types';

export type {
  UIAdapter,
  TBaseFormInputSchema,
  IBaseEditFormInput,
  IEditFormInputOptions,
  IInputFactory,
  IValidationEngine,
  IFormStore
} from './types/interfaces';

export type { InputType, AnyInputSchema } from './types/input-types';
export type { StructureType, AnyStructureSchema } from './types/structure-types';
export type { InputPlugin, PluginRegistry, PluginKind } from './core/PluginRegistry';

// Utility exports
export { Logger, getLogger, createLoggerFromOptions, resetGlobalLogger } from './utils/Logger';
export { extractSchemaDefaults } from './utils/helpers';

export { version } from './version';

// Plugin install functions
const install = (app: App, options = {}) => {
  app.component('EditFormInputs', EditFormInputs);
};

const installVue2 = (Vue: any, options = {}) => {
  Vue.component('EditFormInputs', EditFormInputs);
};

export { install, installVue2 };

// Auto-install for different Vue versions
export default {
  install: (app: App, options = {}) => {
    if ((app as any).version?.startsWith('2.')) {
      installVue2(app as any, options);
    } else {
      install(app, options);
    }
  },

  EditFormInputs
};

// Global browser auto-install
if (typeof window !== 'undefined' && (window as any).Vue) {
  const Vue = (window as any).Vue;

  if (Vue.version?.startsWith('2.')) {
    installVue2(Vue);
  } else {
    Vue.use({ install });
  }
}
