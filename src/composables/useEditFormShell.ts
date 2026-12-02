import { getCurrentInstance, inject, unref } from 'vue';
import { useEditFormInputs, type UseEditFormInputsOptions } from './useEditFormInputs';
import { useFormI18n, type FormI18nApi } from './useFormI18n';
import type { FormLock } from './internal/formStateController';
import {
  EFI_CURRENT_LANG_KEY,
  EFI_ERROR_ADAPTER_KEY,
  EFI_I18N_INJECTION_KEY,
  EFI_INSTALL_UI_ADAPTER_KEY,
  EFI_LANG_MODE_KEY,
  EFI_RULES_KEY,
  EFI_VALIDATION_OPTIONS_KEY
} from './injectionKeys';
import pluginRegistry from '../core/PluginRegistry';
import { instanceId } from '../utils/uniqueId';
import { adapterNameOf, isMultiLangForm, resolveLangMode } from '../utils/formSettings';
import { omitHiddenInputs } from '../utils/formVisibility';

export interface EditFormShellProps {
  modelValue?: unknown;
  value?: unknown;
  schema?: any[];
  options?: Record<string, any>;
  isMultiLang?: boolean;
  deepLevel?: number;
  uiAdapter?: unknown;
  locale?: string;
  messages?: Record<string, any>;
  validation?: Record<string, any> | null;
  errorAdapter?: any;
  rules?: Record<string, any> | null;
  allFormData?: Record<string, any> | null;
  clearHidden?: boolean;
}

/** What the engine's callbacks read from the EditFormInputs instance (its computeds and root element). */
interface ShellHost {
  $el: Element | null;
  lock: FormLock;
  formLangCodes: string[];
}

/**
 * EditFormInputs' bridge to the form engine: what the engine takes once, when the form is created (data, schema, the
 * i18n instance, rules, validation options, error adapter, adapter name), and the events it reports through.
 */
export function useEditFormShell(
  props: EditFormShellProps,
  { emit }: { emit: (event: any, ...args: any[]) => void },
  builtInComponents?: Record<string, unknown>
) {
  const host = getCurrentInstance()?.proxy as unknown as ShellHost;
  // Nested forms share the outer form's instance, so one setLocale() reaches every field.
  const inheritedI18n = inject<FormI18nApi | null>(EFI_I18N_INJECTION_KEY, null);
  const formI18n =
    inheritedI18n ||
    useFormI18n({
      locale: props.locale || 'en',
      fallback: 'en',
      messages: Object.assign({}, pluginRegistry.collectMessages(), props.messages || {})
    });
  const hostAdapter = inject(EFI_INSTALL_UI_ADAPTER_KEY, null);
  const inheritedLangMode = inject(EFI_LANG_MODE_KEY, null);
  const nested = inject(EFI_CURRENT_LANG_KEY, null) !== null;
  const validationOptions = props.validation || inject(EFI_VALIDATION_OPTIONS_KEY, null);
  const formRules = props.rules || inject(EFI_RULES_KEY, null);
  // Per form instance (a List row is one), stable across SSR: field ids and label `for` stay unique.
  const formUid = instanceId('efi');
  const outgoing = (data: Record<string, any>) =>
    props.clearHidden ? omitHiddenInputs(data, engine.inputs.value, engine.isVisible) : data;

  const engineOptions: UseEditFormInputsOptions = {
    initialData: (props.modelValue || props.value || {}) as Record<string, any>,
    initialSchema: props.schema || [],
    deepLevel: props.deepLevel,
    autoValidate: true,
    validation: validationOptions || undefined,
    rules: formRules || undefined,
    errorAdapter: props.errorAdapter || inject(EFI_ERROR_ADAPTER_KEY, null) || undefined,
    ui: { adapter: adapterNameOf(props.uiAdapter || hostAdapter) },
    i18nTranslate: (key, params) => formI18n.t(key, params),
    onDataChange: data => {
      const payload = outgoing(data);

      emit('update:modelValue', payload);
      emit('update:data', payload);
      emit('input', payload);
    },
    onError: err => {
      console.error('EFI', '[EditFormInputs] Error:', err);
    },
    lock: () => host.lock,
    onSubmit: data => emit('submit', outgoing(data)),
    onInvalid: errors => emit('invalid', errors),
    getRootElement: () => host.$el || null,
    builtInComponents,
    getAllFormData: () => props.allFormData,
    getFormUid: () => formUid,
    getLangList: () => host.formLangCodes,
    // Resolved here, not read from the component: the engine reads it while setup() runs, before computeds exist.
    getLangMode: () => resolveLangMode(isMultiLangForm(props, nested), unref(inheritedLangMode))
  };
  const engine = useEditFormInputs(engineOptions);
  // The component publishes the merged `componentOptions` (core + `options` prop + top-level props).
  const { componentOptions: engineComponentOptions, ...api } = engine;

  return {
    ...api,
    engineComponentOptions,
    formI18n,
    ownsI18n: !inheritedI18n,
    t: formI18n.t,
    formUid,
    formRules,
    validationOptions
  };
}
