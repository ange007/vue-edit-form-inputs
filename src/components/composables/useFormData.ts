/**
 * Composable for form data management
 */
import { reactive, computed } from 'vue-demi';
import _ from 'lodash';

type LangOption = {
  value: string
  text: string
}

export interface FormDataState {
  isLoading: boolean
  currentData: Record<string, any>
  currentInputs: any[]
  currentLang: string
  errors: Record<string, string[]>
  isReadingInputs: boolean
  isMounting: boolean
  isInitializing: boolean
  isUpdatingData: boolean
  isEmitting: boolean
  mountedOnce: boolean
  dataInitialized: boolean
  updateDataTimeout: number | null
  buildInputsTimeout: number | null
  debouncedEmitFn: any
}

export function useFormData(initialData: Record<string, any>, initialLang: string) {
  const state = reactive<FormDataState>({
    isLoading: false,
    currentData: { ...initialData },
    currentInputs: [],
    currentLang: initialLang,
    errors: {},
    isReadingInputs: false,
    isMounting: false,
    isInitializing: false,
    isUpdatingData: false,
    isEmitting: false,
    mountedOnce: false,
    dataInitialized: false,
    updateDataTimeout: null,
    buildInputsTimeout: null,
    debouncedEmitFn: null
  });

  const setCurrentData = (data: Record<string, any>) => {
    state.currentData = data;
  };

  const setCurrentInputs = (inputs: any[]) => {
    state.currentInputs = inputs;
  };

  const setCurrentLang = (lang: string) => {
    state.currentLang = lang;
  };

  const setErrors = (errors: Record<string, string[]>) => {
    state.errors = errors;
  };

  const setLoading = (loading: boolean) => {
    state.isLoading = loading;
  };

  const setMounting = (mounting: boolean) => {
    state.isMounting = mounting;
  };

  const setInitializing = (initializing: boolean) => {
    state.isInitializing = initializing;
  };

  const setUpdatingData = (updating: boolean) => {
    state.isUpdatingData = updating;
  };

  const setEmitting = (emitting: boolean) => {
    state.isEmitting = emitting;
  };

  const setReadingInputs = (reading: boolean) => {
    state.isReadingInputs = reading;
  };

  const setMountedOnce = (mounted: boolean) => {
    state.mountedOnce = mounted;
  };

  const setDataInitialized = (initialized: boolean) => {
    state.dataInitialized = initialized;
  };

  const setDebouncedEmitFn = (fn: any) => {
    state.debouncedEmitFn = fn;
  };

  return {
    state,
    setCurrentData,
    setCurrentInputs,
    setCurrentLang,
    setErrors,
    setLoading,
    setMounting,
    setInitializing,
    setUpdatingData,
    setEmitting,
    setReadingInputs,
    setMountedOnce,
    setDataInitialized,
    setDebouncedEmitFn
  };
}
