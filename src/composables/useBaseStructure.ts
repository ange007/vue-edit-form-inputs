import { computed, inject, getCurrentInstance } from 'vue';
import { useFormI18n, type FormI18nApi } from './useFormI18n';
import { EFI_FORM_LOCK_KEY, EFI_I18N_INJECTION_KEY } from './injectionKeys';

export interface UseBaseStructureOptions {
  /** Tabs: useClearKey is also true when flatten resolves (schema `flatten` > `options.isFlatten` > true). Others keep the strict `options.useClearKey === true`. */
  clearKeyWhenFlattened?: boolean;
  /** Sink for flattenData's duplicate-key notice (default console.warn); lets an options.logging logger be routed in. */
  warn?: (message: string) => void;
}

export interface BaseStructureProps {
  input: any;
  modelValue?: any;
  value?: any;
  options: any;
  requestParams?: any;
  uiAdapter?: any;
}

type Emitter = (event: string, payload?: any) => void;

export function useBaseStructure(props: BaseStructureProps, emit: Emitter, options: UseBaseStructureOptions = {}) {
  // eslint-disable-next-line no-console
  const warn = options.warn || ((message: string) => console.warn(message));

  const resolvedAdapter = computed<string>(() => {
    const uiAdapter = props.uiAdapter;

    if (!uiAdapter) {
      return 'native';
    }

    if (typeof uiAdapter === 'string') {
      return uiAdapter;
    }

    if (typeof uiAdapter === 'object' && uiAdapter.name) {
      return uiAdapter.name;
    }

    return 'native';
  });

  const isNativeMode = computed<boolean>(() => {
    const uiAdapter = props.uiAdapter;

    return uiAdapter === 'native' || !uiAdapter;
  });

  const inputLabel = computed<string>(() => {
    if (props.input && props.input.getLabel && typeof props.input.getLabel === 'function') {
      return props.input.getLabel();
    }

    return props.input.label || '';
  });

  // The form-level lock (EditFormInputs `disabled`/`readonly`/`busy`) locks the structure's own
  // controls too (List add/remove/reorder, SwitchSection's switch). Only inside a component's
  // setup: a bare call (the composable's own unit tests) has nothing to inject from.
  const formLock = getCurrentInstance()
    ? inject<{ disabled: boolean; readonly: boolean; busy: boolean } | null>(EFI_FORM_LOCK_KEY, null)
    : null;

  const isDisabled = computed<boolean>(() => {
    if (formLock && (formLock.disabled || formLock.readonly || formLock.busy)) {
      return true;
    }

    if (props.input && props.input.isDisabled && typeof props.input.isDisabled === 'function') {
      return props.input.isDisabled();
    }

    return props.input.disabled || false;
  });

  const hasErrors = computed<boolean>(() => {
    if (props.input && props.input.hasErrors && typeof props.input.hasErrors === 'function') {
      return props.input.hasErrors();
    }

    return false;
  });

  const getInputOption = (key: string, defaultValue?: unknown) => {
    if (props.input && props.input.getOption && typeof props.input.getOption === 'function') {
      return props.input.getOption(key, defaultValue);
    }

    return props.options[key] !== undefined ? props.options[key] : defaultValue;
  };

  const getInitialValue = (fallback = {}) => {
    if (props.modelValue != null) {
      return props.modelValue;
    }

    if (props.value != null) {
      return props.value;
    }

    return fallback;
  };

  const getInputsFromInput = () => {
    if (props.input && props.input.getInputs && typeof props.input.getInputs === 'function') {
      return props.input.getInputs();
    }

    return props.input.inputs || [];
  };

  const getSchemaFromInput = () => {
    if (props.input && props.input.toObject && typeof props.input.toObject === 'function') {
      return props.input.toObject();
    }

    return props.input.schema || props.input;
  };

  const isFlattenResolved = computed<boolean>(() => {
    const opt = props.input && props.input.getOption ? props.input.getOption('flatten') : undefined;

    // Schema-level `flatten` wins outright: when present it overrides the global
    // option even with an explicit `false`.
    if (opt !== undefined) {
      return !!opt;
    }

    // Section's resolver verbatim (no `true` fallback): the `true` default Tabs
    // uses is Tabs-local, kept via the clearKeyWhenFlattened option.
    return !!props.options.isFlatten;
  });

  // Section: options.useClearKey === true.
  // Tabs:     options.useClearKey === true || isFlattenResolved.
  const useClearKey = computed<boolean>(
    () => props.options.useClearKey === true || (options.clearKeyWhenFlattened === true && isFlattenResolved.value)
  );

  const flattenData = (data, prefix, sourceData = null) => {
    if (!data || typeof data !== 'object') {
      return {};
    }

    // No component-local currentData here: the chain ends at modelValue.
    const checkData = sourceData || props.modelValue;
    const flattenedData = {};

    Object.keys(data).forEach(key => {
      const finalKey = useClearKey.value ? key : `${prefix}.${key}`;

      if (useClearKey.value && checkData && Object.prototype.hasOwnProperty.call(checkData, finalKey)) {
        warn(`Duplicate key "${finalKey}" — new value will overwrite previous.`);
      }

      flattenedData[finalKey] = data[key];
    });

    return flattenedData;
  };

  const unflattenData = (prefix, sourceData = null) => {
    const data = sourceData || props.modelValue;

    if (!data || typeof data !== 'object') {
      return {};
    }

    const unflattenedData = {};

    if (useClearKey.value) {
      Object.keys(data).forEach(key => {
        if (!key.includes('.')) {
          unflattenedData[key] = data[key];
        }
      });
    } else {
      const prefixDot = `${prefix}.`;

      // Exact-prefix match, not `includes('.')`: a sibling key that merely
      // contains a dot must not be pulled into this section.
      Object.keys(data).forEach(key => {
        if (key.startsWith(prefixDot)) {
          unflattenedData[key.substring(prefixDot.length)] = data[key];
        }
      });
    }

    return unflattenedData;
  };

  const updateRequestParams = newParams => {
    // The props object stays the live holder of the merged params.
    const next = { ...(props.requestParams || {}), ...newParams };

    if (props.requestParams && typeof props.requestParams === 'object') {
      Object.keys(props.requestParams).forEach(k => {
        if (!(k in next)) {
          delete props.requestParams[k];
        }
      });
      Object.assign(props.requestParams, next);
    } else {
      props.requestParams = next;
    }

    emit('update:requestParams', props.requestParams);
  };

  // Chrome texts use the form's i18n instance (keys `<section>.<key>`), so a structure follows the form language;
  // `options.locale` wins when set. Outside a form a standalone English instance is created on first use.
  const injectedI18n = getCurrentInstance() ? inject<FormI18nApi | null>(EFI_I18N_INJECTION_KEY, null) : null;
  let standaloneI18n: FormI18nApi | null = null;

  const t = (section: string, key: string, fallback?: string) => {
    const i18n = injectedI18n || (standaloneI18n ||= useFormI18n({ locale: 'en', fallback: 'en' }));
    const locale = String(props.options?.locale || i18n.locale.value).split('-')[0];
    const full = `${section}.${key}`;

    // no params: the template comes back as is, so the caller's own `{index}` / `{n}` replace keeps working
    return i18n.hasMessage(full, locale) || i18n.hasMessage(full, 'en')
      ? i18n.t(full, undefined, locale)
      : (fallback ?? key);
  };

  // A counted message: `<section>.<key>.<one|few|many|other>` by the plural rule of the form's language, the plain
  // `<section>.<key>` when the language has no such form. Returns the template (placeholders not filled).
  const tPlural = (section: string, key: string, count: number, fallback?: string) => {
    const i18n = injectedI18n || (standaloneI18n ||= useFormI18n({ locale: 'en', fallback: 'en' }));
    const locale = String(props.options?.locale || i18n.locale.value).split('-')[0];
    let category = 'other';

    try {
      category = new Intl.PluralRules(locale).select(Number(count));
    } catch {
      // an unknown locale code: the generic form
    }

    for (const form of [category, 'other']) {
      const full = `${section}.${key}.${form}`;

      if (i18n.hasMessage(full, locale)) {
        return i18n.t(full, undefined, locale);
      }
    }

    return t(section, key, fallback);
  };

  const emitStructureUpdate = updatedData => {
    emit('update:modelValue', updatedData);
    emit('update:value', updatedData);
    emit('update:data', updatedData);
    emit('input', updatedData);
  };

  return {
    resolvedAdapter,
    isNativeMode,
    useClearKey,
    get requestParams() {
      return props.requestParams;
    },
    inputLabel,
    isDisabled,
    hasErrors,
    getInputOption,
    getInitialValue,
    getInputsFromInput,
    getSchemaFromInput,
    flattenData,
    unflattenData,
    updateRequestParams,
    t,
    tPlural,
    emitStructureUpdate
  };
}
