import { ref, computed, watch, onMounted, onUnmounted, inject, type Ref } from 'vue-demi';
import { pluginRegistry, type PluginRegistry } from '../core/PluginRegistry';
import { createFormStore } from '../core/FormStore';
import { createInputFactory } from '../core/InputFactory';
import { createValidationEngine } from '../core/ValidationEngine';
import { createSchemaParser } from '../core/SchemaParser';
import { TBaseFormInputSchema, IBaseEditFormInput } from '../types/interfaces';
import { ComponentOptions } from '../types';
import { errorHandler } from '../utils';
import { getLogger, createLoggerFromOptions, LoggerOptions } from '../utils/Logger';
import { evaluateCondition, normalizeRule } from '../utils/conditionEval';
import { evaluateExpression, isExpression } from '../utils/expressionEval';
import _ from 'lodash';

// Composable options interface
export interface UseEditFormInputsOptions extends ComponentOptions {
  // Initial data
  initialData?: Record<string, any>

  // Initial schema
  initialSchema?: TBaseFormInputSchema[]

  // Automatic validation
  autoValidate?: boolean

  // Automatic save
  autoSave?: boolean
  autoSaveDelay?: number

  // Schema parser settings
  schemaParser?: {
    language?: string
    isMultiLang?: boolean
    strictMode?: boolean
    allowUnknownTypes?: boolean
  }

  // Validation settings
  validation?: {
    enabled?: boolean
    validateOnChange?: boolean
    validateOnBlur?: boolean
    debounceDelay?: number
  }

  // UI settings
  ui?: {
    adapter?: string
    theme?: string
  }

  // Logging settings
  logging?: LoggerOptions

  // Callbacks
  onDataChange?: (data: Record<string, any>) => void
  onValidationChange?: (isValid: boolean, errors: Record<string, string[]>) => void
  onSchemaChange?: (schema: TBaseFormInputSchema[]) => void
  onError?: (error: Error) => void
}

// Default options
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

// Main composable
export function useEditFormInputs(options: any = {}): any {
  const mergedOptions: any = { ...defaultOptions, ...options };

  // Resolve scoped plugin registry: explicit option > Vue inject > global default.
  // The injected registry is provided by hosts (e.g. page-builder) that need
  // to override specific plugin types without polluting the global registry.
  const scopedRegistry: PluginRegistry =
    (mergedOptions.pluginRegistry as PluginRegistry | undefined)
    || (inject<PluginRegistry | null>('pbPluginRegistry', null) as PluginRegistry | null)
    || pluginRegistry;

  // Initialize logger first so it's available everywhere
  const logger = createLoggerFromOptions({ logging: mergedOptions.logging }) || getLogger();

  instanceCount++;
  logger.info('useEditFormInputs', `Creating useEditFormInputs instance #${instanceCount}`);

  if (instanceCount > 3 && mergedOptions.deepLevel === 0) {
    // Emit a warning instead of throwing to avoid breaking the UI
    logger.warn('useEditFormInputs', 'Too many useEditFormInputs instances detected', { instanceCount });
  }

  // Create core modules
  const formStore = createFormStore(mergedOptions.initialData, mergedOptions.deepLevel);
  const inputFactory = createInputFactory({ registry: scopedRegistry });
  const validationEngine = createValidationEngine();

  // Localize validation messages: when the host passes a translate fn (EditFormInputs.vue
  // forwards its formI18n.t), the engine consults it before its English built-ins. Without
  // this, error messages were always English regardless of locale (setI18n never called).
  if (typeof mergedOptions.i18nTranslate === 'function') {
    validationEngine.setI18n(mergedOptions.i18nTranslate);
  }
  const schemaParser = createSchemaParser({
    ...mergedOptions.schemaParser,
    inputFactory,
    validationEngine
  });

  // Reactive state
  const isLoading = ref(false);
  const isInitializing = ref(true);
  const isValidating = ref(false);
  // Typed as Ref<T> (not ref<T>()) to avoid UnwrapRef recursively expanding the
  // self-referential TBaseFormInputSchema (inputs?: TBaseFormInputSchema[]) — that
  // expansion triggers TS2589 "excessively deep" at every .value read.
  const currentSchema = ref(mergedOptions.initialSchema || []) as unknown as Ref<TBaseFormInputSchema[]>;
  const currentLang = ref('en');
  const inputLanguages = ref<Record<string, string>>({});
  const currentData = computed(() => data.value);
  // Reactive isFlatten — can be updated at runtime via setFlattenMode().
  // Initial value comes from options; default is true (flatten).
  const _isFlatten = ref<boolean>(
    mergedOptions.isFlatten !== undefined
      ? Boolean(mergedOptions.isFlatten)
      : mergedOptions.options?.isFlatten !== undefined
        ? Boolean(mergedOptions.options.isFlatten)
        : true
  );
  const componentOptions = computed(() => ({
    isFlatten: _isFlatten.value,
    debounceWait: mergedOptions.options?.debounceWait ?? mergedOptions.debounceWait ?? 150
  }));

  // Computed properties
  const inputs = computed(() => formStore.getInputs());
  const data = computed(() => formStore.getData());
  const errors = computed(() => formStore.getErrors());
  const isValid = computed(() => !formStore.hasErrors());
  const hasChanges = ref(false);

  // Data management methods.
  // Use per-key updateData (direct assignment) — NOT setData/_.merge — so array
  // shrinks (tag removal, list item removal) propagate correctly.
  // _.merge() merges arrays by index and never drops elements.
  const updateData = (newData: Record<string, any>) => {
    try {
      if (newData && typeof newData === 'object') {
        Object.keys(newData).forEach(key => {
          formStore.updateData(key, newData[key]);
        });
      }

      hasChanges.value = true;

      if (mergedOptions.onDataChange) {
        mergedOptions.onDataChange(formStore.getData());
      }

      if (mergedOptions.autoValidate && mergedOptions.validation?.validateOnChange) {
        validateInputs();
      }

      if (mergedOptions.autoSave) {
        autoSaveData();
      }

    } catch (error) {
      handleError(error as Error, 'updateData');
    }
  };

  const updateInputData = (key: string, value: any) => {
    try {
      formStore.updateData(key, value);
      hasChanges.value = true;

      if (mergedOptions.onDataChange) {
        mergedOptions.onDataChange(formStore.getData());
      }

      if (mergedOptions.autoValidate && mergedOptions.validation?.validateOnChange) {
        validateInputs();
      }

    } catch (error) {
      handleError(error as Error, 'updateInputData');
    }
  };

  // Schema management methods
  const updateSchema = async (newSchema: TBaseFormInputSchema[]) => {
    try {
      isLoading.value = true;
      currentSchema.value = newSchema;

      const parseResult = schemaParser.parse(newSchema);

      if (parseResult.errors.length > 0) {
        logger.warn('useEditFormInputs', 'Schema parsing errors', parseResult.errors);
      }

      formStore.setInputs(parseResult.inputs);

      if (mergedOptions.onSchemaChange) {
        mergedOptions.onSchemaChange(newSchema);
      }

      logger.info('useEditFormInputs', 'Schema updated', {
        totalInputs: parseResult.metadata.totalInputs,
        inputTypes: parseResult.metadata.inputTypes
      });

    } catch (error) {
      handleError(error as Error, 'updateSchema');
    } finally {
      isLoading.value = false;
    }
  };

  // Validation methods
  const validateInputs = async () => {
    if (!mergedOptions.validation?.enabled) {
      return { valid: true, errors: {} };
    }

    try {
      isValidating.value = true;

      // Validate through the ValidationEngine (which actually implements
      // required/email/min/pattern/cross-field rules), NOT formStore.validateForm()
      // — the latter calls input.validate(), which for built-in DefaultInputs is a
      // hard-coded no-op ({valid:true}). Route the real engine result back into the
      // store so the template's invalid-feedback surfaces.
      const result = await validationEngine.validateForm(
        formStore.getInputs(),
        formStore.getData()
      );

      formStore.setErrors(result.errors);

      if (mergedOptions.onValidationChange) {
        mergedOptions.onValidationChange(result.valid, result.errors);
      }

      return result;

    } catch (error) {
      handleError(error as Error, 'validateInputs');

      return { valid: false, errors: {} };
    } finally {
      isValidating.value = false;
    }
  };

  const validateInput = async (key: string) => {
    const input = formStore.findInput(key);

    if (!input) {
      logger.warn('useEditFormInputs', `Input with key '${key}' not found`);

      return { valid: true, errors: [] };
    }

    try {
      const value = formStore.getDataValue(key);

      return await validationEngine.validateInput(input, value);
    } catch (error) {
      handleError(error as Error, 'validateInput');

      return { valid: false, errors: ['Validation error'] };
    }
  };

  // Reset methods
  const resetForm = () => {
    try {
      formStore.resetForm();
      hasChanges.value = false;
      logger.info('useEditFormInputs', 'Form reset');
    } catch (error) {
      handleError(error as Error, 'resetForm');
    }
  };

  const resetValidation = () => {
    try {
      formStore.clearErrors();
      logger.info('useEditFormInputs', 'Validation reset');
    } catch (error) {
      handleError(error as Error, 'resetValidation');
    }
  };

  // Auto-save
  let autoSaveTimeout: NodeJS.Timeout | null = null;

  const autoSaveData = () => {
    if (!mergedOptions.autoSave) {
return;
}

    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }

    autoSaveTimeout = setTimeout(() => {
      logger.info('useEditFormInputs', 'Auto-saving data:', formStore.getData());
      // Server-save logic can be added here
    }, mergedOptions.autoSaveDelay);
  };

  // Error handling
  const handleError = (error: Error, context: string) => {
    errorHandler.handle(error, context);

    if (mergedOptions.onError) {
      mergedOptions.onError(error);
    }
  };

  // Utility methods
  const getInputByKey = (key: string) => {
    return formStore.findInput(key);
  };

  const hasInput = (key: string) => {
    return !!formStore.findInput(key);
  };

  const getInputValue = (key: string, defaultValue?: any) => {
    return formStore.getDataValue(key, defaultValue);
  };

  const setInputValue = (key: string, value: any) => {
    updateInputData(key, value);
  };

  const removeInput = (key: string) => {
    try {
      formStore.removeInput(key);
      formStore.removeDataKey(key);
      logger.info('useEditFormInputs', `Input '${key}' removed`);
    } catch (error) {
      handleError(error as Error, 'removeInput');
    }
  };

  // Additional input helpers (from EditFormInputs.vue)
  const isStructureInput = (input: any) => {
    if (!input) {
return false;
}

    if (input.isStructure && typeof input.isStructure === 'function') {
      return !!input.isStructure();
    }

    const type = input.getType ? input.getType() : (input.schema && input.schema.type || input.type || '');
    const structureTypes = ['tabs', 'tab', 'columns', 'column', 'list', 'compact-list', 'section', 'switch-section', 'card', 'group', 'accordion', 'accordion-section', 'stepper', 'grid', 'panel', 'multilang-section'];

    return structureTypes.includes(type);
  };

  const getRenderedComponent = (input: any) => {
    if (!input) {
return 'div';
}

    const type = input.getType ? input.getType() : (input.schema && input.schema.type || input.type || 'text');

    // Plugin registry takes priority over built-in components.
    // Uses the scoped registry resolved at composable init so host overrides
    // (e.g. page-builder image picker) win over global plugins.
    const pluginComponent = scopedRegistry.get(type);

    if (pluginComponent) {
return pluginComponent;
}

    // Map input types to registered component names (PascalCase)
    const componentMap: Record<string, string> = {
      'text': 'TextInput',
      'textarea': 'TextareaInput',
      'email': 'TextInput',
      'password': 'TextInput',
      'search': 'TextInput',
      'tel': 'TextInput',
      'url': 'TextInput',
      'number': 'NumberInput',
      'select': 'SelectInput',
      'checkbox': 'CheckboxInput',
      'radio': 'RadioInput',
      'range': 'RangeInput',
      'date': 'DateInput',
      // FlatPickrPlugin overrides via pluginRegistry when registered.
      'date-time': 'DateTimeInput',
      'date-range': 'DateRangeInput',
      'time': 'TimeInput',
      'file': 'FileInput',
      'tags': 'TagsInput',
      'rich-text': 'RichTextInput',
      'color': 'ColorInput',
      'color-palette': 'ColorPaletteInput',
      'gradient': 'GradientInput',
      'switch': 'SwitchInput',
      'button': 'ButtonInput',
      'map': 'MapInput',
      'image': 'ImageInput',
      'image-uploader': 'ImageInput',
      'code': 'CodeInput',
      'editor': 'EditorInput',
      'checkbox-group': 'CheckboxGroupInput',
      'spin-number': 'SpinNumberInput',
      'button-toggle-group': 'ButtonToggleGroupInput',
      'combobox': 'ComboboxInput',
      // Structure components
      'accordion': 'Accordion',
      'accordion-section': 'Accordion',
      'section': 'Section',
      'columns': 'Columns',
      'column': 'Columns',
      'tabs': 'Tabs',
      'tab': 'Tabs',
      'list': 'List',
      'switch-section': 'SwitchSection',
      'multilang-section': 'MultiLangSection'
    };

    return componentMap[type] || type;
  };

  // Adapter key convention (matches each input's `availableAdapters` map):
  // 'native' | 'bootstrap' (bootstrap-vue v2) | 'bootstrap3' (bootstrap-vue-next / v3) |
  // 'vuetify' (Vuetify 2) | 'vuetify3' (Vuetify 3) | 'tailwind'.
  // Version suffix ('3'/'-vue3'/'-next') is preserved, NOT collapsed — a host on
  // bootstrap-vue-next selecting 'bootstrap3' must get bootstrap-vue-next markup, not
  // silently fall back to bootstrap-vue v2 markup (that was the previous bug: any string
  // containing "bootstrap" collapsed to the v2 key regardless of requested version).
  const getAdapterName = () => {
    const adapter = mergedOptions.ui?.adapter || 'bootstrap';

    if (typeof adapter === 'string') {
      const isV3 = /3|next/i.test(adapter);

      if (adapter.includes('bootstrap')) {
        return isV3 ? 'bootstrap3' : 'bootstrap';
      }

      if (adapter.includes('vuetify')) {
        return isV3 ? 'vuetify3' : 'vuetify';
      }

      if (adapter.includes('tailwind')) {
return 'tailwind';
}

      if (adapter.includes('native')) {
return 'native';
}
    }

    return 'native';
  };

  const getInputKey = (input: any, index: number, withId?: boolean) => {
    const key = input.getKey ? input.getKey() : 'input_' + index;

    return withId ? 'input_' + key + '_' + index : key;
  };

  // Convert snake_case schema keys to camelCase for Vue component props
  // e.g. data_urls → dataUrls, upload_url → uploadUrl
  const toCamelCase = (str: string): string =>
    str.replace(/_([a-z])/g, (_, char: string) => char.toUpperCase());

  /**
   * 3-tier schema separation:
   *   1. Top-level UNIVERSAL keys → spread as Vue component props (whitelist)
   *   2. schema.options.* → spread as Vue component props (snake_case → camelCase)
   *   3. schema.props (object) → passed as `htmlAttrs` for v-bind passthrough
   *      on inner native HTML elements
   *
   * Top-level NON-universal keys are IGNORED — plugin/component-specific
   * config must live under schema.options.*.
   */
  const UNIVERSAL_TOP_LEVEL_KEYS = [
    'name', 'placeholder', 'disabled', 'readonly', 'required', 'helpText',
    'class', 'style', 'value', 'items', 'rules', 'conditions',
    'multiLang', 'currentLanguage', 'availableLanguages', 'inputs',
    'languageSelectorPosition'
  ];

  const getInputProps = (input: any) => {
    const props: any = {};

    if (!input || !input.schema) {
return props;
}

    const schema = input.schema;

    // Tier 1: universal top-level keys
    for (const key of UNIVERSAL_TOP_LEVEL_KEYS) {
      if (schema[key] !== undefined) {
        props[key] = schema[key];
      }
    }

    if (schema.type) {
props.type = schema.type;
}

    // Tier 2: schema.options.* → spread as camelCased props
    if (schema.options && typeof schema.options === 'object' && !Array.isArray(schema.options)) {
      for (const key in schema.options) {
        const camelKey = toCamelCase(key);

        if (props[camelKey] === undefined) {
          props[camelKey] = schema.options[key];
        }
      }
    }

    // Tier 3: schema.props → htmlAttrs passthrough (NOT flattened)
    if (schema.props && typeof schema.props === 'object' && !Array.isArray(schema.props)) {
      props.htmlAttrs = schema.props;
    }

    // Language handling.
    // inputLanguages map stores ONLY user-driven per-input overrides
    // (via per-input lang button → onInputLanguageChange). schema.currentLanguage
    // is treated as a fallback default; global currentLang.value wins by default
    // so top-level lang selector propagates to all un-overridden inputs.
    if (mergedOptions.schemaParser?.isMultiLang || schema.multiLang) {
      const inputKey = schema.key || '';

      if (schema.multiLang && inputKey) {
        props.currentLanguage = inputLanguages.value[inputKey]
          || currentLang.value
          || schema.currentLanguage
          || 'en';
      } else {
        props.currentLanguage = currentLang.value;
      }

      props.availableLanguages = schema.availableLanguages || ['en', 'uk'];
    }

    return props;
  };

  const getInputData = (input: any, index: number) => {
    const key = getInputKey(input, index);
    const schema = input && input.schema ? input.schema : {};
    const isMultiLang = mergedOptions.schemaParser?.isMultiLang || schema.multiLang;
    let value = getInputValue(key);

    if (value === undefined && input && input.getValue) {
      const schemaDefault = input.getValue();

      if (schemaDefault !== undefined) {
value = schemaDefault;
}
    }

    if (isMultiLang && value && typeof value === 'object') {
return value;
}

    if (!isMultiLang && value && typeof value === 'object' && !Array.isArray(value)) {
      const possibleLangs = ['en', 'uk', 'de', 'fr', 'es', 'it', 'pl'];
      const hasLangKeys = Object.keys(value).some(k => possibleLangs.includes(k));

      if (hasLangKeys) {
return value[currentLang.value] || value['en'] || Object.values(value)[0] || '';
}
    }

    return value;
  };

  const isVisible = (input: any) => {
    if (!input) {
return false;
}

    if (input.getOption) {
      const visibleIf = input.getOption('visible');

      // Phase 10A: string expression — evaluate against full form data
      if (isExpression(visibleIf)) {
        return evaluateExpression(visibleIf, formStore.getData());
      }

      if (visibleIf && typeof visibleIf === 'object') {
        // Each entry in `visible` is { fieldKey: rule } where rule is either:
        //   - primitive (legacy `equals` shortcut)
        //   - { value, operator } single rule
        //   - array of either of the above (any-match)
        // ALL fieldKey entries must match (AND), each entry's array of rules is OR.
        const fieldKeys = Object.keys(visibleIf);

        for (const fieldKey of fieldKeys) {
          const itemValue = getInputValue(fieldKey);
          const rawRules = visibleIf[fieldKey];
          const rules = Array.isArray(rawRules) ? rawRules : [rawRules];
          // OR over rules for this field
          let anyMatch = false;

          for (const raw of rules) {
            const { value, operator } = normalizeRule(raw);

            // Legacy quirk: when actual is undefined and expected is false (with equals), treat as match
            if (typeof itemValue === 'undefined' && operator === 'equals' && value === false) {
              anyMatch = true;
              break;
            }

            if (typeof itemValue !== 'undefined' && evaluateCondition(itemValue, value, operator)) {
              anyMatch = true;
              break;
            }

            // operator-only rules (e.g. `empty`, `not_empty`) work even when itemValue is undefined
            if (operator === 'empty' || operator === 'not_empty') {
              if (evaluateCondition(itemValue, value, operator)) {
                anyMatch = true;
                break;
              }
            }
          }

          if (!anyMatch) {
return false;
}
        }

        return true;
      }
    }

    return !input.hasCondition || !input.hasCondition();
  };

  const hasErrors = (input: any) => {
    const key = input.getKey ? input.getKey() : '';
    const errs = errors.value[key];

    return errs && errs.length > 0;
  };

  const getErrorMessage = (input: any) => {
    const key = input.getKey ? input.getKey() : '';
    const errs = errors.value[key];

    return errs ? errs[0] : '';
  };

  const onInput = (value: any, input: any, index: number) => {
    const key = getInputKey(input, index);
    const schema = input && input.schema ? input.schema : {};
    const isMultiLang = mergedOptions.schemaParser?.isMultiLang || schema.multiLang;
    const currentLangVal = inputLanguages.value[key] || currentLang.value || 'en';
    const possibleLangs = ['en', 'uk', 'de', 'fr', 'es', 'it', 'pl'];

    let normalizedValue = value;

    if (value && typeof value === 'object') {
      if ('target' in value && value.target && 'value' in value.target) {
        normalizedValue = value.target.value;
      } else if ('detail' in value && value.detail !== undefined) {
        normalizedValue = value.detail;
      }
    }

    const isMultiLangObject = isMultiLang && normalizedValue && typeof normalizedValue === 'object' &&
      !('target' in normalizedValue) && !('detail' in normalizedValue) &&
      Object.keys(normalizedValue).some(k => ['en', 'uk'].includes(k));

    if (componentOptions.value.isFlatten) {
      if (isMultiLang) {
        if (isMultiLangObject) {
          // Full multilang object — replace entirely
          updateData({ [key]: normalizedValue });
        } else {
          // Preserve all languages, update only the current one
          const existingValue = _.cloneDeep(getInputValue(key) || {});

          existingValue[currentLangVal] = normalizedValue;
          updateData({ [key]: existingValue });
        }
      } else {
        updateData({ [key]: normalizedValue });
      }
    } else {
      // Nested mode
      if (isMultiLang) {
        if (isMultiLangObject) {
          updateInputData(key, normalizedValue);
        } else {
          // Preserve all languages, update only the current one
          const existingValue = _.cloneDeep(getInputValue(key) || {});

          existingValue[currentLangVal] = normalizedValue;
          updateInputData(key, existingValue);
        }
      } else {
        updateInputData(key, normalizedValue);
      }
    }
  };

  const onInputBase = (data: any) => {
    // Structure components (Columns, Tabs, List, etc.) emit { [key]: value }.
    // Use per-key updateData (direct assignment) — NOT setData/_.merge — so that
    // array deletions are applied correctly (_.merge never removes array elements).
    if (data && typeof data === 'object') {
      Object.keys(data).forEach(key => {
        formStore.updateData(key, data[key]);
      });
      hasChanges.value = true;

      if (mergedOptions.onDataChange) {
        mergedOptions.onDataChange(formStore.getData());
      }

      if (mergedOptions.autoValidate && mergedOptions.validation?.validateOnChange) {
        validateInputs();
      }
    }
  };

  const onLanguageChange = (lang: string) => {
    currentLang.value = lang;
  };

  const onInputLanguageChange = (lang: string, input: any) => {
    const key = input && input.getKey ? input.getKey() : '';

    if (!key) {
return;
}

    // Vue 2 reactivity: assigning a NEW key on ref({}).value doesn't trigger
    // reactive consumers. Spread-replace so dependents (getInputPropsWithDynamic
    // re-evaluation, computed currentLanguage in adapters) re-bind.
    inputLanguages.value = { ...inputLanguages.value, [key]: lang };
  };

  /**
   * Merge external data into formStore WITHOUT triggering onDataChange/emit.
   * Used to keep child EFI formStore up-to-date when the parent updates modelValue/value props.
   */
  const syncData = (newData: Record<string, any>) => {
    if (!newData || typeof newData !== 'object') {
return;
}

    const current = formStore.getData();

    if (!_.isEqual(current, newData)) {
      formStore.mergeData(newData);
    }
  };

  // Debug methods
  const getDebugInfo = () => {
    return {
      instanceCount,
      options: mergedOptions,
      state: {
        isLoading: isLoading.value,
        isInitializing: isInitializing.value,
        isValidating: isValidating.value,
        hasChanges: hasChanges.value,
        inputsCount: inputs.value.length,
        dataKeys: Object.keys(data.value),
        errorsCount: Object.keys(errors.value).length
      },
      store: formStore.getState()
    };
  };

  const logDebugInfo = () => {
    logger.info('useEditFormInputs', 'Debug info:', getDebugInfo());
  };

  // Initialization
  const initialize = async () => {
    try {
      isInitializing.value = true;
      logger.info('useEditFormInputs', 'Initializing useEditFormInputs...');

      if (currentSchema.value.length > 0) {
        await updateSchema(currentSchema.value as TBaseFormInputSchema[]);
      }

      if (mergedOptions.autoValidate) {
        await validateInputs();
      }

      logger.info('useEditFormInputs', 'useEditFormInputs initialized successfully');

    } catch (error) {
      handleError(error as Error, 'initialize');
    } finally {
      isInitializing.value = false;
    }
  };

  // Track watch handles for cleanup on unmount.
  const watchStops: Array<() => void> = [];

  // Cleanup
  const destroy = () => {
    try {
      if (autoSaveTimeout) {
        clearTimeout(autoSaveTimeout);
      }

      // Stop all watchers registered by this composable instance.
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

  // Lifecycle hooks
  onMounted(() => {
    initialize();
  });

  onUnmounted(() => {
    destroy();
  });

  // Watchers (handle stored for explicit cleanup in destroy()).
  watchStops.push(
    watch(
      () => currentSchema.value,
      newSchema => {
        if (newSchema && newSchema.length > 0) {
          updateSchema(newSchema as TBaseFormInputSchema[]);
        }
      },
      { deep: true }
    )
  );

  // Public API
  const api: any = {
    // Reactive properties
    isLoading,
    inputs,
    data,

    // Data management methods
    updateData,
    validateInputs,
    resetForm,

    // Additional methods
    updateSchema,
    updateInputData,
    validateInput,
    resetValidation,
    getInputByKey,
    hasInput,
    getInputValue,
    setInputValue,
    removeInput,

    currentLang,
    inputLanguages,
    currentData,
    componentOptions,
    isStructureInput,
    getRenderedComponent,
    getAdapterName,
    getInputKey,
    getInputProps,
    getInputData,
    isVisible,
    hasErrors,
    getErrorMessage,
    onInput,
    onInputBase,
    onLanguageChange,
    onInputLanguageChange,
    syncData,
    setFlattenMode: (v: boolean) => {
 _isFlatten.value = Boolean(v);
},

    // Computed properties
    errors,
    isValid: computed(() => isValid.value),
    hasChanges: computed(() => hasChanges.value),
    isValidating: computed(() => isValidating.value),

    // Debug
    getDebugInfo,
    logDebugInfo,

    // Cleanup
    destroy
  };

  // Store global instance for the top-level (deepLevel === 0)
  if (mergedOptions.deepLevel === 0) {
    globalInstance = api;
  }

  return api;
}

// Get the global instance
export function getGlobalEditFormInputs(): any {
  return globalInstance;
}

// Reset global state
export function resetGlobalEditFormInputs(): void {
  globalInstance = null;
  instanceCount = 0;
  const logger = getLogger();

  logger.info('useEditFormInputs', 'Global useEditFormInputs state reset');
}
