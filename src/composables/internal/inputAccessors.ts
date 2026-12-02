import type { Ref } from 'vue';

export interface InputAccessorsDeps {
  formStore: any;
  logger: any;
  handleError: (err: Error, ctx: string) => void;
  updateInputData: (key: string, value: any) => void;
  hasChanges: Ref<boolean>;
}

export interface InputAccessors {
  getInputByKey(key: string): any;
  hasInput(key: string): boolean;
  getInputValue(key: string, defaultValue?: any): any;
  setInputValue(key: string, value: any): void;
  removeInput(key: string): void;
  resetForm(): void;
}

export function createInputAccessors(deps: InputAccessorsDeps): InputAccessors {
  const { formStore, logger, handleError, updateInputData, hasChanges } = deps;

  return {
    getInputByKey: key => formStore.findInput(key),
    hasInput: key => !!formStore.findInput(key),
    getInputValue: (key, defaultValue) => formStore.getDataValue(key, defaultValue),
    setInputValue: (key, value) => updateInputData(key, value),
    removeInput: key => {
      try {
        formStore.removeInput(key);
        formStore.removeDataKey(key);
        logger.info('useEditFormInputs', `Input '${key}' removed`);
      } catch (error) {
        handleError(error as Error, 'removeInput');
      }
    },
    resetForm: () => {
      try {
        formStore.resetForm();
        hasChanges.value = false;
        logger.info('useEditFormInputs', 'Form reset');
      } catch (error) {
        handleError(error as Error, 'resetForm');
      }
    }
  };
}
