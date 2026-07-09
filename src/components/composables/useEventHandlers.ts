/**
 * Composable for handling form events
 */
import _ from 'lodash';
import { updateDataFromInput, updateDataFromStructure, normalizeEventValue } from '../utils/dataUtils';

export function useEventHandlers() {
  const onInput = (
    value: any,
    input: any,
    index: number,
    getInputKey: (input: any, index: number, withId?: boolean) => string,
    currentData: Record<string, any>,
    currentOptions: Record<string, any>,
    errors: Record<string, string[]>,
    validateInput: (input: any, value: any) => Promise<void>,
    debouncedEmitUpdate: (data: Record<string, any>) => void,
    setCurrentData: (data: Record<string, any>) => void,
    setErrors: (errors: Record<string, string[]>) => void
  ) => {
    // Normalize value from DOM/Event objects
    value = normalizeEventValue(value);

    const key = getInputKey(input, index);
    const newData = updateDataFromInput(key, value, currentData, currentOptions.isFlatten);

    // Only update if data actually changed
    const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;

    if (!lodashRef.isEqual(currentData, newData)) {
      setCurrentData(newData);
      debouncedEmitUpdate(newData);
    }

    // Validate input
    validateInput(input, value);
  };

  const onInputBase = (
    data: Record<string, any>,
    input: any,
    _index: number | undefined,
    currentData: Record<string, any>,
    currentOptions: Record<string, any>,
    debouncedEmitUpdate: (data: Record<string, any>) => void,
    setCurrentData: (data: Record<string, any>) => void
  ) => {
    const isStructure = input && input.isStructure && input.isStructure();
    const newData = updateDataFromStructure(data, currentData, currentOptions.isFlatten, isStructure);

    const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;

    if (!lodashRef.isEqual(currentData, newData)) {
      setCurrentData(newData);
      debouncedEmitUpdate(newData);
    }
  };

  const onLanguageChange = (
    lang: string,
    _input: any | undefined,
    _index: number | undefined,
    buildInputs: (pushEvent?: boolean) => Promise<void>,
    setCurrentLang: (lang: string) => void
  ) => {
    setCurrentLang(lang);
    buildInputs();
  };

  const debouncedEmitUpdateFactory = (
    emit: any,
    currentOptions: Record<string, any>
  ) => {
    const lodashRef = typeof window !== 'undefined' && window._ ? window._ : _;
    const wait = Number(currentOptions.debounceWait ?? 150);

    // Store latest values in a mutable ref so the debounced callback always reads fresh data
    const latest: { data: Record<string, any>; isEmitting: boolean; isReadingInputs: boolean } = {
      data: {},
      isEmitting: false,
      isReadingInputs: false
    };

    const debouncedFn = lodashRef.debounce(() => {
      if (!latest.isEmitting && !latest.isReadingInputs) {
        const payload = { ...latest.data };

        try {
          emit('update:modelValue', payload);
          emit('update:value', payload);
          emit('update:data', payload);
          emit('input', payload);
        } catch (e) {
          console.error('[EditFormInputs] Error emitting:', e);
        }
      }
    }, wait, { leading: false, trailing: true });

    return (currentData: Record<string, any>, isEmitting: boolean, isReadingInputs: boolean) => {
      // Update the latest refs before triggering the debounced call
      latest.data = currentData;
      latest.isEmitting = isEmitting;
      latest.isReadingInputs = isReadingInputs;
      debouncedFn();
    };
  };

  return {
    onInput,
    onInputBase,
    onLanguageChange,
    debouncedEmitUpdateFactory
  };
}
