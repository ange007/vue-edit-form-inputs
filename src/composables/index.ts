// Main composable export
export * from './useEditFormInputs';

// UI adapter composable export
export * from './useUIAdapter';

import {
  useEditFormInputs,
  getGlobalEditFormInputs,
  resetGlobalEditFormInputs,
  UseEditFormInputsOptions
} from './useEditFormInputs';

import {
  useUIAdapter,
  provideUIAdapter,
  useAdapterComponent,
  useAdapterClasses,
  type UIAdapterContext
} from './useUIAdapter';

export {
  useEditFormInputs,
  getGlobalEditFormInputs,
  resetGlobalEditFormInputs,
  useUIAdapter,
  provideUIAdapter,
  useAdapterComponent,
  useAdapterClasses
};

export type { UseEditFormInputsOptions };
export type { UIAdapterContext };
