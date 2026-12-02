import type { createValidationController } from './validationController';
import type { FormStateController } from './formStateController';

export interface ValidationApiDeps {
  mergedOptions: any;
  validation: ReturnType<typeof createValidationController>;
  formState: FormStateController;
  /** Resolves once the lazy components the schema uses have loaded and registered their nested forms. */
  whenLoaded?: () => Promise<void>;
}

/** The validation members of the public API: the controller's, plus the two that also touch the touched state. */
export function createValidationApi({ mergedOptions, validation, formState, whenLoaded }: ValidationApiDeps) {
  return {
    /** Validate the whole form now. An explicit call is a request to see the result: every field
     *  counts as touched (as for validate()), so its errors show. Mount and record changes
     *  validate through the controller directly and stay hidden until the field is touched. */
    validateInputs: async () => {
      await whenLoaded?.();
      formState.markTouched(formState.fieldKeys());

      return validation.validateInputs();
    },
    validateInput: validation.validateInput,
    validateField: validation.validateField,
    /** The field was left: touched, and validated at once. */
    blurField: (key: string) => {
      formState.markTouched(String(key));

      if (mergedOptions.validation?.validateOnBlur !== false) {
        void validation.validateField(String(key));
      }
    },
    resetValidation: validation.resetValidation
  };
}
