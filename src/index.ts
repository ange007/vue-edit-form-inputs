import { App } from 'vue';
import EditFormInputs from './components/EditFormInputs.vue';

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
  ButtonToggleGroupInput,
  DateTimeInput,
  DateRangeInput,
  ComboboxInput,
  HiddenInput,
  INPUT_TYPES
} from './components/inputs';
export type { InputComponentMap, SelectOption } from './components/inputs';

export * from './components/structure';

export { SchemaParser } from './core/SchemaParser';
export { InputFactory } from './core/InputFactory';
export { FormStore } from './core/FormStore';
export { ValidationEngine } from './core/ValidationEngine';
export { laravelErrors, jsonApiErrors, problemDetailsErrors, issuesErrors } from './utils/serverErrors';
export type { ServerErrorAdapter, ServerFieldErrors } from './utils/serverErrors';
export { parseRules, parseRuleNames, hasRequiredRule, splitRuleString } from './core/ruleParser';
export type { ParsedRule, RuleObject, RuleInput, InlineRuleFunction, ParseRulesOptions } from './core/ruleParser';
export type { FormRule, FormRules, FormRuleFunction, UnknownRuleMode } from './core/ValidationEngine';
export { pluginRegistry, createPluginRegistry } from './core/PluginRegistry';
export { normalizeFieldSchema, SCHEMA_TYPE_KEYS } from './schema/contract';
export type { KeySpec, TypeKeys } from './schema/contract';
export { validateSchema } from './schema/validateSchema';
export type {
  SchemaIssue,
  SchemaIssueCode,
  SchemaValidationResult,
  ValidateSchemaOptions
} from './schema/validateSchema';

// The field adapter components of a UI framework are not in this entry: a host imports the one it
// uses (`vue-edit-form-inputs/adapters/bootstrap-vue3`, ...), which registers them here.
export {
  registerAdapterPack,
  resolveAdapterComponent,
  hasAdapterPack,
  toAdapterKey,
  ADAPTER_ENTRIES
} from './adapters/components';
export type { AdapterPack, AdapterKey } from './adapters/components';

// Engine registries: plug a real editor or map into rich-text / code / editor / map fields
export { registerEditorEngine, getEditorEngine, listEditorEngines } from './core/engines/editor';
export type { EditorEngine, EditorEngineInstance } from './core/engines/editor';
export { registerMapEngine, getMapEngine, listMapEngines } from './core/engines/map';
export type { MapEngine, MapEngineInstance, Coordinates as MapEngineCoordinates } from './core/engines/map';

export {
  gradientToCss,
  normalizeGradient,
  isGradientValue,
  DEFAULT_GRADIENT
} from './components/inputs/gradient/utils';
export type { GradientValue, GradientStop } from './components/inputs/gradient/utils';

export { EditFormInputsBuilder } from './builders/EditFormInputsBuilder';
export { InputBuilder } from './builders/InputBuilder';
export { SchemaBuilder } from './builders/SchemaBuilder';

export {
  useEditFormInputs,
  getGlobalEditFormInputs,
  resetGlobalEditFormInputs,
  useUIAdapter,
  provideUIAdapter,
  useAdapterComponent,
  useAdapterClasses
} from './composables';

export { useFormI18n, BUILTIN_VALIDATION_MESSAGES } from './composables/useFormI18n';
export type { FormI18nOptions, FormI18nApi, LocaleCode, MessageMap } from './composables/useFormI18n';

export { useHttp, debounce } from './composables/useHttp';
export { useMultiLang } from './composables/useMultiLang';
export { useUiI18n, EFI_I18N_INJECTION_KEY } from './composables/useUiI18n';

export type { DeepLevel, InputKey, InputValue, ValidationRule, ValidationResult, ComponentOptions } from './types';

export type {
  UIAdapter,
  TBaseFormInputSchema,
  IBaseEditFormInput,
  ChoiceOption,
  FieldCondition,
  IEditFormInputOptions,
  IInputFactory,
  IValidationEngine,
  IFormStore,
  FormLock,
  FieldMeta,
  FormValidationResult
} from './types/interfaces';

export type * from './types/input-types';
export type { StructureType, AnyStructureSchema } from './types/structure-types';
export type { InputPlugin, PluginRegistry, PluginKind } from './core/PluginRegistry';

export { Logger, getLogger, createLoggerFromOptions, resetGlobalLogger } from './utils/Logger';
export { createRemoteRule } from './utils/remoteValidation';
export type { RemoteRuleOptions } from './utils/remoteValidation';
export { extractSchemaDefaults } from './utils/helpers';
export type { OptionsSource, OptionsSourceContext } from './utils/optionsSource';
export type { UploadFn, UploadContext, UploadedFile, HttpPostFn } from './utils/upload';

export { version } from './version';

import { install } from './install';

export { install };

export default {
  install: (app: App, options = {}) => {
    install(app, options);
  },

  EditFormInputs
};

// The browser auto-install (`Vue.use` on a global `Vue`) is the entry `vue-edit-form-inputs/auto`: a side
// effect here would keep the whole library in every bundle that imports one name from this entry.
