import { cloneDeep, isEqual } from '../../utils/object';
import type { Ref } from 'vue';
import {
  normalizeInputEvent,
  isMultiLangValueObject,
  isTranslatableField,
  languageFor,
  type LangCtx
} from '../../utils/form/inputValue';
import { getInputKey } from '../../utils/form/inputRendering';

export interface ValueControllerDeps {
  formStore: any;
  mergedOptions: any;
  hasChanges: Ref<boolean>;
  isFlatten: Ref<boolean>;
  currentLang: Ref<string>;
  inputLanguages: Ref<Record<string, string>>;
  /** How the form relates to languages (mode, form languages): which language a field is written in. Without it the form is an ordinary one. */
  getLangCtx?: () => Partial<LangCtx>;
  validateInputs: () => Promise<any> | any;
  /** Debounced validation of the changed fields (validationController.scheduleFieldValidation). */
  scheduleFieldValidation?: (keys: string[]) => void;
  clearExternalErrorForInput?: (key: string) => void;
  handleError: (err: Error, ctx: string) => void;
  /** Form-level disabled/readonly/busy: user edits (onInput/onInputBase) are dropped. */
  isLocked?: () => boolean;
  /** A user edit changed these keys (form-state API: touched, no longer pristine). */
  onUserChange?: (keys: string[]) => void;
  /** The parent pushed its model in (syncData) - the form-state API may re-base. */
  onExternalSync?: () => void;
  /** True while a nested form announces the schema defaults it wrote (see useEditFormInputs.runAsDefaults). */
  isApplyingDefaults?: () => boolean;
  /** These keys got schema defaults from a nested form: baseline, not edits. */
  onDefaultsChange?: (keys: string[]) => void;
}

export interface ValueController {
  updateData(newData: Record<string, any>): void;
  updateInputData(key: string, value: any): void;
  onInput(value: any, input: any, index: number): void;
  onInputBase(data: any): void;
  syncData(newData: Record<string, any>, options?: { replace?: boolean }): void;
}

export function createValueController(deps: ValueControllerDeps): ValueController {
  const {
    formStore,
    mergedOptions,
    hasChanges,
    isFlatten,
    currentLang,
    inputLanguages,
    getLangCtx,
    validateInputs,
    scheduleFieldValidation,
    clearExternalErrorForInput,
    handleError,
    isLocked,
    onUserChange,
    onExternalSync,
    isApplyingDefaults,
    onDefaultsChange
  } = deps;

  const locked = () => typeof isLocked === 'function' && isLocked();
  const userChanged = (keys: string[]) => {
    if (keys.length > 0 && typeof onUserChange === 'function') {
      onUserChange(keys);
    }
  };

  const clearServerError = (key: string) => {
    if (key && typeof clearExternalErrorForInput === 'function') {
      clearExternalErrorForInput(key);
    }
  };

  // A change validates ONLY the field(s) it touched, debounced and owned by the
  // validation controller (it also revalidates the fields that already have an error).
  // Only a change that names no field falls back to the full-form validateInputs().
  const notifyChange = (changedKeys?: string[]) => {
    hasChanges.value = true;

    if (mergedOptions.onDataChange) {
      mergedOptions.onDataChange(formStore.getData());
    }

    if (mergedOptions.autoValidate && mergedOptions.validation?.validateOnChange) {
      if (!changedKeys) {
        validateInputs();
      } else if (changedKeys.length > 0) {
        if (typeof scheduleFieldValidation === 'function') {
          scheduleFieldValidation(changedKeys);
        } else {
          validateInputs();
        }
      }
    }
  };

  // Use per-key updateData (direct assignment) — NOT setData/_.merge — so array
  // shrinks (tag removal, list item removal) propagate correctly.
  // _.merge() merges arrays by index and never drops elements.
  const updateData = (newData: Record<string, any>) => {
    try {
      if (newData && typeof newData === 'object') {
        const keys = Object.keys(newData);

        for (const key of keys) {
          clearServerError(key);
          formStore.updateData(key, newData[key]);
        }

        notifyChange(keys);
      } else {
        notifyChange();
      }
    } catch (error) {
      handleError(error as Error, 'updateData');
    }
  };

  const updateInputData = (key: string, value: any) => {
    try {
      clearServerError(key);
      formStore.updateData(key, value);
      notifyChange([key]);
    } catch (error) {
      handleError(error as Error, 'updateInputData');
    }
  };

  const onInput = (value: any, input: any, index: number) => {
    // A disabled/readonly/busy form takes no edits, even from a control that
    // ignores its own `disabled`/`readonly` prop.
    if (locked()) {
      return;
    }

    const key = getInputKey(input, index);

    userChanged([key]);
    const schema = input && input.schema ? input.schema : {};

    // Editing a field clears any server (422) error reported for it.
    clearServerError(key);
    // What the control emitted goes into the language the field shows: languageFor (the form's language in a
    // multilingual form, else the field's own choice). A field that is not translatable is written as it is.
    const langCtx: LangCtx = {
      isMultiLangMode: !!mergedOptions.schemaParser?.isMultiLang,
      currentLang: currentLang.value,
      inputLanguages: inputLanguages.value,
      ...(getLangCtx ? getLangCtx() : {})
    };
    const isMultiLang = isTranslatableField(schema, langCtx);
    const currentLangVal = languageFor(schema, key, langCtx);

    const normalizedValue = normalizeInputEvent(value);
    const isFullMultiLang = isMultiLangValueObject(normalizedValue, isMultiLang);
    const write = isFlatten.value ? (v: any) => updateData({ [key]: v }) : (v: any) => updateInputData(key, v);

    if (!isMultiLang || isFullMultiLang) {
      write(normalizedValue);

      return;
    }

    const currentValue = isFlatten.value ? formStore.getDataValue(key) : formStore.getDataValue(key);
    // A plain value the field held before it became translatable is replaced by the language map.
    const existingValue =
      currentValue && typeof currentValue === 'object' && !Array.isArray(currentValue) ? cloneDeep(currentValue) : {};

    existingValue[currentLangVal] = normalizedValue;
    write(existingValue);
  };

  // Structure components (Columns, Tabs, List, etc.) emit { [key]: value }.
  // Use per-key updateData (direct assignment) — NOT setData/_.merge — so array
  // deletions apply correctly (_.merge never removes array elements).
  const onInputBase = (data: any) => {
    if (!data || typeof data !== 'object' || locked()) {
      return;
    }

    // A structure emits its whole slice, not just the edited field: only the
    // keys whose value really changed count as edited (touched, and their
    // server error clears, as for a plain field).
    const changed: string[] = [];

    for (const key of Object.keys(data)) {
      if (!isEqual(formStore.getDataValue(key), data[key])) {
        changed.push(key);
        clearServerError(key);
      }

      formStore.updateData(key, data[key]);
    }

    // A nested form's schema defaults are not an edit: the baseline takes them, the form stays pristine.
    if (isApplyingDefaults && isApplyingDefaults()) {
      const before = hasChanges.value;

      onDefaultsChange?.(changed);
      notifyChange(changed);
      hasChanges.value = before;

      return;
    }

    userChanged(changed);
    notifyChange(changed);
  };

  /**
   * Merge external data into formStore WITHOUT triggering onDataChange/emit.
   * Used to keep child EFI formStore up-to-date when the parent updates
   * modelValue/value props.
   */
  const syncData = (newData: Record<string, any>, options?: { replace?: boolean }) => {
    if (!newData || typeof newData !== 'object') {
      return;
    }

    const current = formStore.getData();

    if (!isEqual(current, newData)) {
      formStore.mergeData(newData, options);

      if (typeof onExternalSync === 'function') {
        onExternalSync();
      }
    }
  };

  return { updateData, updateInputData, onInput, onInputBase, syncData };
}
