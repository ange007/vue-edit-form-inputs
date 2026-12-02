import { ref, computed, type Ref } from 'vue';
import { TBaseFormInputSchema, UseEditFormInputsOptions, UseEditFormInputsReturn } from '../types/interfaces';
import { errorHandler } from '../utils';
import { validateSchema as _validateSchema, type SchemaValidationResult } from '../schema/validateSchema';

import { createEngineCore, resolveIsFlatten } from './internal/engineCore';
import { createServerErrors } from './internal/serverErrors';
import { createFormContexts } from '../utils/form/contexts';
import { createValueController } from './internal/valueController';
import { createValidationController } from './internal/validationController';
import { createValidationApi } from './internal/validationApi';
import { createSchemaController } from './internal/schemaController';
import { createInputAccessors } from './internal/inputAccessors';
import { createErrorApi } from './internal/errorApi';
import { createLanguageApi } from './internal/languageApi';
import { createRenderApi } from '../utils/form/renderApi';
import { createFormStateController } from './internal/formStateController';
import { createLifecycle } from './internal/lifecycle';
import { NestedEditFormInputs } from '../utils/nestedForm';
import { createLazyLoads } from './internal/lazyLoads';
import { getRenderedComponent, isStructureInput } from '../utils/form/inputRendering';

export type { UseEditFormInputsOptions, UseEditFormInputsReturn } from '../types/interfaces';

const defaultOptions: UseEditFormInputsOptions = {
  initialData: {},
  initialSchema: [],
  autoValidate: true,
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
    debounceDelay: 300,
    showErrors: 'touched'
  },

  ui: {
    adapter: 'native',
    theme: 'default'
  }
};

/**
 * The form engine: wires the controllers in `./internal/*` (each owns one concern) into the instance API
 * the EditFormInputs component and its hosts use. The order below is the dependency order; a few
 * dependencies are late-bound (`() => formState...`) where two controllers need each other.
 */
export function useEditFormInputs(options: UseEditFormInputsOptions = {}): UseEditFormInputsReturn {
  const mergedOptions: any = {
    ...defaultOptions,
    ...options,
    // One level deeper: `validation: { showErrors: 'always' }` must not drop `enabled` & co.
    validation: { ...defaultOptions.validation, ...(options.validation || {}) }
  };
  const { scopedRegistry, logger, formStore, inputFactory, validationEngine, schemaParser } =
    createEngineCore(mergedOptions);

  const isLoading = ref(false);
  const isInitializing = ref(true);
  const isValidating = ref(false);
  // Typed as Ref<T> (not ref<T>()) to avoid UnwrapRef recursively expanding the
  // self-referential TBaseFormInputSchema — that expansion triggers TS2589.
  const currentSchema = ref(mergedOptions.initialSchema || []) as unknown as Ref<TBaseFormInputSchema[]>;
  const currentLang = ref('en');
  const inputLanguages = ref<Record<string, string>>({});
  // "Something was written since the baseline": set by every change, cleared by a reset. The public
  // `hasChanges` is derived from the per-field dirty state (formState below).
  const hasChanges = ref(false);
  const isFlatten = ref<boolean>(resolveIsFlatten(mergedOptions));

  const componentOptions = computed(() => ({
    isFlatten: isFlatten.value,
    debounceWait: mergedOptions.options?.debounceWait ?? mergedOptions.debounceWait ?? 150
  }));

  const inputs = computed(() => formStore.getInputs());
  // formStore.getData() returns the store's live reactive data object, so
  // `data.value` / `currentData.value` keep the same reference across reads
  // and per-key writes — the parent can watch one object, no copy per read.
  const data = computed(() => formStore.getData());

  const handleError = (error: Error, context: string) => {
    errorHandler.handle(error, context);
    mergedOptions.onError?.(error);
  };

  const contexts = createFormContexts({
    formStore,
    mergedOptions,
    currentLang,
    inputLanguages,
    getInputValue: (key, defaultValue) => accessors.getInputValue(key, defaultValue)
  });
  const serverErrors = createServerErrors({
    formStore,
    mergedOptions,
    knownKeys: () => formState.knownKeys(),
    childrenValid: () => formState.childrenValid()
  });
  const validation = createValidationController({
    formStore,
    validationEngine,
    logger,
    mergedOptions,
    isValidating,
    handleError,
    // validateInputs() must answer with the same merged view `isValid` shows:
    // a held server error makes it invalid until the field is edited or the
    // server errors are cleared.
    getExternalErrors: serverErrors.heldServerErrors,
    // The same context the template's v-show reads: one definition of "hidden".
    getVisibilityCtx: () => contexts.visibilityCtx()
  });
  const lazyLoads = createLazyLoads({
    componentsOf: type => {
      const component = getRenderedComponent({ type }, scopedRegistry);
      const drawn = typeof component === 'string' ? mergedOptions.builtInComponents?.[component] : component;

      // A structure draws its nested forms through this one.
      return isStructureInput({ type }) ? [drawn, NestedEditFormInputs] : [drawn];
    },
    childCount: () => formState.childCount()
  });

  lazyLoads.start(currentSchema.value);
  // validate/reset/submit/setErrors/focusFirstInvalid, per-field meta and the
  // form-level lock, on top of the two error channels.
  const formState = createFormStateController({
    formStore,
    mergedOptions,
    errors: serverErrors.errors,
    externalErrors: serverErrors.externalErrors,
    inheritedErrors: serverErrors.inheritedErrors,
    userEdited: hasChanges,
    validateInputs: validation.validateInputs,
    whenLoaded: lazyLoads.settled,
    clearExternalErrors: serverErrors.clearExternalErrors,
    cancelPendingValidation: () => validation.cancelPending(),
    clearShownErrors: () => errorApi.clearShown()
  });
  const value = createValueController({
    formStore,
    mergedOptions,
    hasChanges,
    isFlatten,
    currentLang,
    inputLanguages,
    getLangCtx: contexts.langCtx,
    validateInputs: validation.validateInputs,
    scheduleFieldValidation: validation.scheduleFieldValidation,
    // A field's server error clears the moment the user edits that field.
    clearExternalErrorForInput: serverErrors.clearExternalErrorForInput,
    handleError,
    isLocked: formState.isLocked,
    onUserChange: formState.onUserChange,
    onExternalSync: formState.onExternalSync,
    isApplyingDefaults: formState.isApplyingDefaults,
    onDefaultsChange: keys => formState.rebaseKeys(keys)
  });
  const schema = createSchemaController({
    formStore,
    schemaParser,
    logger,
    mergedOptions,
    currentSchema,
    isLoading,
    isInitializing,
    handleError,
    validateInputs: validation.validateInputs,
    // Schema defaults written into the model are the baseline: not dirty, and reset() restores them.
    onDefaultsApplied: formState.announceDefaults,
    onSchema: lazyLoads.start
  });
  const accessors = createInputAccessors({
    formStore,
    logger,
    handleError,
    updateInputData: value.updateInputData,
    hasChanges
  });
  // Validation always runs; the error API decides what is shown (touched / server / showErrors).
  const errorApi = createErrorApi({
    errors: serverErrors.errors,
    touched: formState.touched,
    serverErrors: serverErrors.heldServerErrors,
    showErrors: () => mergedOptions.validation?.showErrors
  });
  const languageApi = createLanguageApi({
    currentLang,
    inputLanguages,
    langCtx: contexts.langCtx,
    getInputValue: accessors.getInputValue,
    canChooseFieldLanguage: contexts.isOrdinaryLangForm
  });
  const renderApi = createRenderApi({ mergedOptions, scopedRegistry, formState, contexts });
  const validationApi = createValidationApi({ mergedOptions, validation, formState, whenLoaded: lazyLoads.settled });

  const getDebugInfo = () => ({
    options: mergedOptions,
    state: {
      isLoading: isLoading.value,
      isInitializing: isInitializing.value,
      isValidating: isValidating.value,
      hasChanges: formState.isDirty.value,
      inputsCount: inputs.value.length,
      dataKeys: Object.keys(data.value),
      errorsCount: Object.keys(serverErrors.errors.value).length
    },
    store: formStore.getState()
  });

  const { destroy } = createLifecycle({
    currentSchema,
    externalErrors: serverErrors.externalErrors,
    inputLanguages,
    isOrdinaryLangForm: contexts.isOrdinaryLangForm,
    initializeSchema: schema.initialize,
    updateSchema: schema.updateSchema,
    forwardErrorsToChildren: formState.forwardErrorsToChildren,
    teardown: [
      () => validation.cancelPending(),
      () => errorApi.stop(),
      () => formStore.destroy(),
      () => validationEngine.destroy()
    ],
    handleError
  });

  return {
    isLoading,
    inputs,
    data,
    // Same reference as data.value / formStore.getData() across reads and per-key writes, so watchers and v-model see one reactive object.
    currentData: data,
    errors: serverErrors.errors,
    componentOptions,
    currentLang,
    inputLanguages,
    isValid: serverErrors.isValid,
    // Derived from the per-field dirty state (deep compare with the baseline).
    hasChanges: computed(() => formState.isDirty.value),
    isValidating: computed(() => isValidating.value),

    // Form state: validate / submit / reset, per-field meta, the lock, nested forms and schema defaults.
    validate: formState.validate,
    submit: formState.submit,
    reset: formState.reset,
    focusFirstInvalid: formState.focusFirstInvalid,
    fieldMeta: computed(() => formState.fieldMeta.value),
    getFieldMeta: formState.getFieldMeta,
    markTouched: formState.markTouched,
    isDirty: computed(() => formState.isDirty.value),
    isTouched: computed(() => formState.isTouched.value),
    isSubmitting: computed(() => formState.isSubmitting.value),
    formLock: computed(() => formState.lock.value),
    registerChild: formState.registerChild,
    runAsDefaults: formState.runAsDefaults,
    setDefaultsParent: formState.setDefaultsParent,
    asChild: formState.asChild,

    // Data in.
    updateData: value.updateData,
    updateInputData: value.updateInputData,
    onInput: value.onInput,
    onInputBase: value.onInputBase,
    syncData: value.syncData,

    ...validationApi,

    // Server (422) errors.
    setErrors: serverErrors.setErrors,
    /** Server errors whose key no field renders; shown as form-level messages. */
    unassignedErrors: serverErrors.unassignedErrors,
    unassignedMessages: serverErrors.unassignedMessages,
    clearErrors: serverErrors.clearErrors,
    setExternalErrors: serverErrors.setExternalErrors,
    clearExternalErrors: serverErrors.clearExternalErrors,
    clearExternalErrorForInput: serverErrors.clearExternalErrorForInput,

    // What is shown.
    hasErrors: errorApi.hasErrors,
    getErrorMessage: errorApi.getErrorMessage,
    visibleErrors: errorApi.visibleErrors,

    updateSchema: schema.updateSchema,
    /** `validateSchema` with this form's knowledge: its registered types (plugins) and its rules. */
    checkSchema: (toCheck: unknown): SchemaValidationResult =>
      _validateSchema(toCheck, { types: inputFactory.getInputTypes(), rules: validationEngine.getRules() }),

    ...accessors,
    // The legacy reset (no emit) leaves the form pristine too: touched cleared,
    // baseline = the restored data (also when it fell back to input defaults).
    resetForm: () => {
      accessors.resetForm();
      formState.afterLegacyReset();
    },

    ...languageApi,
    ...renderApi,

    setFlattenMode: (v: boolean) => {
      isFlatten.value = Boolean(v);
    },

    getDebugInfo,
    logDebugInfo: () => logger.info('useEditFormInputs', 'Debug info:', getDebugInfo()),
    destroy
  };
}

/**
 * @deprecated Forms no longer share a global instance: two forms on a page must not read each
 * other's state, so nothing is stored. Always returns `null`; keep the instance you created
 * (or a template ref) instead. Kept exported so existing imports compile.
 */
export function getGlobalEditFormInputs(): UseEditFormInputsReturn | null {
  return null;
}

/**
 * @deprecated There is no global state to reset any more; this does nothing. Kept exported so
 * existing imports (test setups) compile.
 */
export function resetGlobalEditFormInputs(): void {
  // intentionally empty
}
