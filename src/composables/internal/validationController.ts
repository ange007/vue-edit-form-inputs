import type { Ref } from 'vue';

export interface ValidationControllerDeps {
  formStore: any
  validationEngine: any
  logger: any
  mergedOptions: any
  isValidating: Ref<boolean>
  handleError: (err: Error, ctx: string) => void
}

export interface ValidationController {
  validateInputs(): Promise<{ valid: boolean; errors: Record<string, string[]> }>
  validateInput(key: string): Promise<{ valid: boolean; errors: string[] }>
  resetValidation(): void
  autoSaveData(): void
  cancelAutoSave(): void
}

export function createValidationController(deps: ValidationControllerDeps): ValidationController {
  const { formStore, validationEngine, logger, mergedOptions, isValidating, handleError } = deps;

  const validateInputs = async () => {
    if (!mergedOptions.validation?.enabled) {
      return { valid: true, errors: {} };
    }

    try {
      isValidating.value = true;

      // Validate through the ValidationEngine (which actually implements
      // required/email/min/pattern/cross-field rules), NOT formStore.validateForm()
      // — the latter calls input.validate(), which for built-in DefaultInputs is a
      // hard-coded no-op ({valid:true}). Route the real engine result back into the
      // store so the template's invalid-feedback surfaces.
      const result = await validationEngine.validateForm(
        formStore.getInputs(),
        formStore.getData()
      );

      formStore.setErrors(result.errors);

      if (mergedOptions.onValidationChange) {
        mergedOptions.onValidationChange(result.valid, result.errors);
      }

      return result;
    } catch (error) {
      handleError(error as Error, 'validateInputs');

      return { valid: false, errors: {} };
    } finally {
      isValidating.value = false;
    }
  };

  const validateInput = async (key: string) => {
    const input = formStore.findInput(key);

    if (!input) {
      logger.warn('useEditFormInputs', `Input with key '${key}' not found`);

      return { valid: true, errors: [] };
    }

    try {
      const value = formStore.getDataValue(key);

      return await validationEngine.validateInput(input, value);
    } catch (error) {
      handleError(error as Error, 'validateInput');

      return { valid: false, errors: ['Validation error'] };
    }
  };

  const resetValidation = () => {
    try {
      formStore.clearErrors();
      logger.info('useEditFormInputs', 'Validation reset');
    } catch (error) {
      handleError(error as Error, 'resetValidation');
    }
  };

  let autoSaveTimeout: NodeJS.Timeout | null = null;

  const autoSaveData = () => {
    if (!mergedOptions.autoSave) {
      return;
    }

    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
    }

    autoSaveTimeout = setTimeout(() => {
      logger.info('useEditFormInputs', 'Auto-saving data:', formStore.getData());
    }, mergedOptions.autoSaveDelay);
  };

  const cancelAutoSave = () => {
    if (autoSaveTimeout) {
      clearTimeout(autoSaveTimeout);
      autoSaveTimeout = null;
    }
  };

  return { validateInputs, validateInput, resetValidation, autoSaveData, cancelAutoSave };
}
