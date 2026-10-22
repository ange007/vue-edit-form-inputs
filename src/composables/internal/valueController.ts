import _ from 'lodash';
import type { Ref } from 'vue';
import { normalizeInputEvent, isMultiLangValueObject } from './inputValue';
import { getInputKey } from './inputRendering';

export interface ValueControllerDeps {
  formStore: any
  mergedOptions: any
  hasChanges: Ref<boolean>
  isFlatten: Ref<boolean>
  currentLang: Ref<string>
  inputLanguages: Ref<Record<string, string>>
  validateInputs: () => Promise<any> | any
  autoSaveData: () => void
  handleError: (err: Error, ctx: string) => void
}

export interface ValueController {
  updateData(newData: Record<string, any>): void
  updateInputData(key: string, value: any): void
  onInput(value: any, input: any, index: number): void
  onInputBase(data: any): void
  syncData(newData: Record<string, any>): void
}

export function createValueController(deps: ValueControllerDeps): ValueController {
  const {
    formStore, mergedOptions, hasChanges, isFlatten, currentLang, inputLanguages,
    validateInputs, autoSaveData, handleError
  } = deps;

  const notifyChange = () => {
    hasChanges.value = true;

    if (mergedOptions.onDataChange) {
      mergedOptions.onDataChange(formStore.getData());
    }

    if (mergedOptions.autoValidate && mergedOptions.validation?.validateOnChange) {
      validateInputs();
    }
  };

  // Use per-key updateData (direct assignment) — NOT setData/_.merge — so array
  // shrinks (tag removal, list item removal) propagate correctly.
  // _.merge() merges arrays by index and never drops elements.
  const updateData = (newData: Record<string, any>) => {
    try {
      if (newData && typeof newData === 'object') {
        for (const key of Object.keys(newData)) {
          formStore.updateData(key, newData[key]);
        }
      }

      notifyChange();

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
      notifyChange();
    } catch (error) {
      handleError(error as Error, 'updateInputData');
    }
  };

  const onInput = (value: any, input: any, index: number) => {
    const key = getInputKey(input, index);
    const schema = input && input.schema ? input.schema : {};
    const isMultiLang = !!(mergedOptions.schemaParser?.isMultiLang || schema.multiLang);
    const currentLangVal = inputLanguages.value[key] || currentLang.value || 'en';

    const normalizedValue = normalizeInputEvent(value);
    const isFullMultiLang = isMultiLangValueObject(normalizedValue, isMultiLang);
    const write = isFlatten.value
      ? (v: any) => updateData({ [key]: v })
      : (v: any) => updateInputData(key, v);

    if (!isMultiLang || isFullMultiLang) {
      write(normalizedValue);

      return;
    }

    // Preserve all languages, update only the current one
    const currentValue = isFlatten.value
      ? formStore.getDataValue(key)
      : formStore.getDataValue(key);
    const existingValue = _.cloneDeep(currentValue || {});

    existingValue[currentLangVal] = normalizedValue;
    write(existingValue);
  };

  // Structure components (Columns, Tabs, List, etc.) emit { [key]: value }.
  // Use per-key updateData (direct assignment) — NOT setData/_.merge — so array
  // deletions apply correctly (_.merge never removes array elements).
  const onInputBase = (data: any) => {
    if (!data || typeof data !== 'object') {
      return;
    }

    for (const key of Object.keys(data)) {
      formStore.updateData(key, data[key]);
    }

    notifyChange();
  };

  /**
   * Merge external data into formStore WITHOUT triggering onDataChange/emit.
   * Used to keep child EFI formStore up-to-date when the parent updates
   * modelValue/value props.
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

  return { updateData, updateInputData, onInput, onInputBase, syncData };
}
