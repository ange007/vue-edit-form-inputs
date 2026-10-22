import { ref, computed, watch, onMounted, onUnmounted, inject, type Ref } from 'vue';
import { pluginRegistry, type PluginRegistry } from '../core/PluginRegistry';
import { createFormStore } from '../core/FormStore';
import { createInputFactory } from '../core/InputFactory';
import { createValidationEngine } from '../core/ValidationEngine';
import { createSchemaParser } from '../core/SchemaParser';
import { TBaseFormInputSchema } from '../types/interfaces';
import { ComponentOptions } from '../types';
import { errorHandler } from '../utils';
import { getLogger, createLoggerFromOptions, LoggerOptions } from '../utils/Logger';

import {
  isStructureInput as _isStructureInput,
  getRenderedComponent as _getRenderedComponent,
  getAdapterName as _getAdapterName,
  getInputKey as _getInputKey
} from './internal/inputRendering';
import { getInputProps as _getInputProps } from './internal/inputProps';
import { getInputData as _getInputData } from './internal/inputValue';
import { isVisible as _isVisible } from './internal/inputVisibility';
import { createValueController } from './internal/valueController';
import { createValidationController } from './internal/validationController';
import { createSchemaController } from './internal/schemaController';
import { createInputAccessors } from './internal/inputAccessors';
import { createErrorApi } from './internal/errorApi';
import { createLanguageApi } from './internal/languageApi';

// Composable options interface
export interface UseEditFormInputsOptions extends ComponentOptions {
  initialData?: Record<string, any>
  initialSchema?: TBaseFormInputSchema[]
  autoValidate?: boolean
  autoSave?: boolean
  autoSaveDelay?: number

  schemaParser?: {
    language?: string
    isMultiLang?: boolean
    strictMode?: boolean
    allowUnknownTypes?: boolean
  }

  validation?: {
    enabled?: boolean
    validateOnChange?: boolean
    validateOnBlur?: boolean
    debounceDelay?: number
  }

  ui?: {
    adapter?: string
    theme?: string
  }

  logging?: LoggerOptions

  onDataChange?: (data: Record<string, any>) => void
  onValidationChange?: (isValid: boolean, errors: Record<string, string[]>) => void
  onSchemaChange?: (schema: TBaseFormInputSchema[]) => void
  onError?: (error: Error) => void
}

const defaultOptions: UseEditFormInputsOptions = {
  initialData: {},
  initialSchema: [],
  autoValidate: true,
  autoSave: false,
  autoSaveDelay: 1000,
  deepLevel: 0,
  debounceDelay: 500,

  schemaParser: {
    language: 'en',
    isMultiLang: false,
    strictMode: false,
    allowUnknownTypes: true
  },

  validation: {
    enabled: true,
    validateOnChange: true,
    validateOnBlur: true,
    debounceDelay: 300
  },

  ui: {
    adapter: 'bootstrap-vue',
    theme: 'default'
  }
};

// Global state to prevent multiple top-level instances
let globalInstance: any = null;
let instanceCount = 0;

function resolveRegistry(mergedOptions: any): PluginRegistry {
  // explicit option > Vue inject > global default.
  return (mergedOptions.pluginRegistry as PluginRegistry | undefined)
    || (inject<PluginRegistry | null>('pbPluginRegistry', null) as PluginRegistry | null)
    || pluginRegistry;
}

function resolveIsFlatten(mergedOptions: any): boolean {
  if (mergedOptions.isFlatten !== undefined) {
    return Boolean(mergedOptions.isFlatten);
  }

  if (mergedOptions.options?.isFlatten !== undefined) {
    return Boolean(mergedOptions.options.isFlatten);
  }

  return true;
}

// Main composable — thin assembler over internal controllers/helpers.
export function useEditFormInputs(options: any = {}): any {
  const mergedOptions: any = { ...defaultOptions, ...options };
  const scopedRegistry = resolveRegistry(mergedOptions);
  const logger = createLoggerFromOptions({ logging: mergedOptions.logging }) || getLogger();

  instanceCount++;
  logger.info('useEditFormInputs', `Creating useEditFormInputs instance #${instanceCount}`);

  if (instanceCount > 3 && mergedOptions.deepLevel === 0) {
    logger.warn('useEditFormInputs', 'Too many useEditFormInputs instances detected', { instanceCount });
  }

  const formStore = createFormStore(mergedOptions.initialData, mergedOptions.deepLevel);
  const inputFactory = createInputFactory({ registry: scopedRegistry });
  const validationEngine = createValidationEngine();

  // Localize validation messages: host passes translate fn (EditFormInputs.vue
  // forwards its formI18n.t). Without setI18n, error messages are always English.
  if (typeof mergedOptions.i18nTranslate === 'function') {
    validationEngine.setI18n(mergedOptions.i18nTranslate);
  }

  const schemaParser = createSchemaParser({
    ...mergedOptions.schemaParser, inputFactory, validationEngine
  });

  const isLoading = ref(false);
  const isInitializing = ref(true);
  const isValidating = ref(false);
  // Typed as Ref<T> (not ref<T>()) to avoid UnwrapRef recursively expanding the
  // self-referential TBaseFormInputSchema — that expansion triggers TS2589.
  const currentSchema = ref(mergedOptions.initialSchema || []) as unknown as Ref<TBaseFormInputSchema[]>;
  const currentLang = ref('en');
  const inputLanguages = ref<Record<string, string>>({});
  const hasChanges = ref(false);
  const _isFlatten = ref<boolean>(resolveIsFlatten(mergedOptions));

  const componentOptions = computed(() => ({
    isFlatten: _isFlatten.value,
    debounceWait: mergedOptions.options?.debounceWait ?? mergedOptions.debounceWait ?? 150
  }));

  const inputs = computed(() => formStore.getInputs());
  const data = computed(() => formStore.getData());
  const errors = computed(() => formStore.getErrors());
  const isValid = computed(() => !formStore.hasErrors());
  const currentData = computed(() => data.value);

  const handleError = (error: Error, context: string) => {
    errorHandler.handle(error, context);
    mergedOptions.onError?.(error);
  };

  const validation = createValidationController({
    formStore, validationEngine, logger, mergedOptions, isValidating, handleError
  });
  const value = createValueController({
    formStore, mergedOptions, hasChanges, isFlatten: _isFlatten,
    currentLang, inputLanguages,
    validateInputs: validation.validateInputs,
    autoSaveData: validation.autoSaveData,
    handleError
  });
  const schema = createSchemaController({
    formStore, schemaParser, logger, mergedOptions,
    currentSchema, isLoading, isInitializing, handleError,
    validateInputs: validation.validateInputs
  });
  const accessors = createInputAccessors({
    formStore, logger, handleError,
    updateInputData: value.updateInputData, hasChanges
  });
  const errorApi = createErrorApi(errors);
  const langApi = createLanguageApi(currentLang, inputLanguages);

  /**
   * Does this input carry languages? Either the form is in multilang mode and the field declares itself
   * translatable, or the field declares it on its own (`options.multi_lang` from the backend arrives as
   * `multiLang` after the snake-to-camel pass in `internal/inputProps`).
   */
  const isMultiLangInput = (input: any): boolean => {
    const schema = input && input.schema ? input.schema : {};
    const declared = schema.multiLang === true
      || !!(schema.options && (schema.options.multi_lang === true || schema.options.multiLang === true));

    return declared;
  };

  /** The language this field is being edited in: its own override if it has one, otherwise the form's. */
  const languageOf = (input: any): string => {
    const key = input && input.getKey ? input.getKey() : '';
    const own = key ? inputLanguages.value[key] : '';

    return String(own || currentLang.value || '');
  };

  // Context builders for pure helpers — computed each call so they see current refs.
  const propsCtx = () => ({
    isMultiLangMode: !!mergedOptions.schemaParser?.isMultiLang,
    currentLang: currentLang.value,
    inputLanguages: inputLanguages.value
  });
  const valueCtx = () => ({
    isMultiLangMode: !!mergedOptions.schemaParser?.isMultiLang,
    currentLang: currentLang.value,
    getInputValue: accessors.getInputValue
  });
  const visibilityCtx = () => ({
    getData: () => formStore.getData(),
    getInputValue: accessors.getInputValue
  });

  const getRenderedComponent = (input: any) => _getRenderedComponent(input, scopedRegistry);
  const getAdapterName = () => _getAdapterName(mergedOptions.ui?.adapter);
  const getInputProps = (input: any) => _getInputProps(input, propsCtx());
  const getInputData = (input: any, index: number) => _getInputData(input, index, valueCtx());
  const isVisible = (input: any) => _isVisible(input, visibilityCtx());

  const getDebugInfo = () => ({
    instanceCount,
    options: mergedOptions,
    state: {
      isLoading: isLoading.value, isInitializing: isInitializing.value,
      isValidating: isValidating.value, hasChanges: hasChanges.value,
      inputsCount: inputs.value.length,
      dataKeys: Object.keys(data.value),
      errorsCount: Object.keys(errors.value).length
    },
    store: formStore.getState()
  });

  const watchStops: Array<() => void> = [];

  const destroy = () => {
    try {
      validation.cancelAutoSave();

      while (watchStops.length) {
        const stop = watchStops.pop();

        try {
 stop && stop();
} catch { /* ignore */ }
      }

      formStore.destroy();
      validationEngine.destroy();
      instanceCount--;
      logger.info('useEditFormInputs', `useEditFormInputs instance destroyed. Remaining: ${instanceCount}`);
    } catch (error) {
      handleError(error as Error, 'destroy');
    }
  };

  onMounted(() => {
 schema.initialize();
});
  onUnmounted(() => {
 destroy();
});

  watchStops.push(
    watch(() => currentSchema.value, newSchema => {
      if (newSchema && newSchema.length > 0) {
        schema.updateSchema(newSchema as TBaseFormInputSchema[]);
      }
    }, { deep: true })
  );

  const api: any = {
    isLoading, inputs, data, currentData, errors, componentOptions,
    currentLang, inputLanguages,
    isValid: computed(() => isValid.value),
    hasChanges: computed(() => hasChanges.value),
    isValidating: computed(() => isValidating.value),

    updateData: value.updateData,
    updateInputData: value.updateInputData,
    onInput: value.onInput,
    onInputBase: value.onInputBase,
    syncData: value.syncData,

    validateInputs: validation.validateInputs,
    validateInput: validation.validateInput,
    resetValidation: validation.resetValidation,

    updateSchema: schema.updateSchema,

    ...accessors,
    ...errorApi,
    ...langApi,

    isStructureInput: _isStructureInput,
    getRenderedComponent, getAdapterName,
    getInputKey: _getInputKey,
    isMultiLangInput, languageOf,
    getInputProps, getInputData, isVisible,

    setFlattenMode: (v: boolean) => {
 _isFlatten.value = Boolean(v);
},

    getDebugInfo,
    logDebugInfo: () => logger.info('useEditFormInputs', 'Debug info:', getDebugInfo()),
    destroy
  };

  if (mergedOptions.deepLevel === 0) {
    globalInstance = api;
  }

  return api;
}

export function getGlobalEditFormInputs(): any {
  return globalInstance;
}

export function resetGlobalEditFormInputs(): void {
  globalInstance = null;
  instanceCount = 0;
  getLogger().info('useEditFormInputs', 'Global useEditFormInputs state reset');
}
