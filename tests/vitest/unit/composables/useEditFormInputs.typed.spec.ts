import { describe, it, beforeEach, expect, expectTypeOf } from 'vitest';
import {
  useEditFormInputs,
  resetGlobalEditFormInputs,
  getGlobalEditFormInputs
} from '../../../../src/composables/useEditFormInputs';
import type { UseEditFormInputsOptions, UseEditFormInputsReturn } from '../../../../src/types';

describe('useEditFormInputs — typed API', () => {
  beforeEach(() => {
    resetGlobalEditFormInputs();
  });

  it('returns every member named by UseEditFormInputsReturn', () => {
    const options: UseEditFormInputsOptions = {
      initialData: { name: 'x' },
      autoValidate: false
    };
    const api = useEditFormInputs(options);

    const members: Array<keyof UseEditFormInputsReturn> = [
      'isLoading',
      'inputs',
      'data',
      'currentData',
      'errors',
      'componentOptions',
      'currentLang',
      'inputLanguages',
      'isValid',
      'hasChanges',
      'isValidating',
      'updateData',
      'updateInputData',
      'onInput',
      'onInputBase',
      'syncData',
      'validateInputs',
      'validateInput',
      'resetValidation',
      'setErrors',
      'clearErrors',
      'setExternalErrors',
      'clearExternalErrors',
      'clearExternalErrorForInput',
      'updateSchema',
      // ...accessors
      'getInputByKey',
      'hasInput',
      'getInputValue',
      'setInputValue',
      'removeInput',
      'resetForm',
      // ...errorApi
      'hasErrors',
      'getErrorMessage',
      // ...langApi
      'onLanguageChange',
      'onInputLanguageChange',
      'isStructureInput',
      'getRenderedComponent',
      'getAdapterName',
      'getInputKey',
      'isMultiLangInput',
      'languageOf',
      'getInputProps',
      'getInputData',
      'isVisible',
      'setFlattenMode',
      'getDebugInfo',
      'logDebugInfo',
      'destroy'
    ];

    for (const m of members) {
      expect(api).toHaveProperty(m);
    }
  });

  it('exposes typed options, return and getGlobalEditFormInputs signatures', () => {
    const api = useEditFormInputs({ initialData: {} });
    expectTypeOf(useEditFormInputs).parameter(0).toEqualTypeOf<UseEditFormInputsOptions | undefined>();
    expectTypeOf(api).not.toBeAny();
    expectTypeOf(api).toEqualTypeOf<UseEditFormInputsReturn>();
    expectTypeOf(getGlobalEditFormInputs()).toEqualTypeOf<UseEditFormInputsReturn | null>();
  });
});
