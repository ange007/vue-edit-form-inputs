/**
 * Composable for input validation
 */

export function useInputValidation() {
  const validateInput = async (
    input: any,
    value: any,
    validationEngine: any,
    errors: Record<string, string[]>,
    setErrors: (errors: Record<string, string[]>) => void
  ): Promise<void> => {
    if (!input.getValidationRules || !input.getValidationRules()) {
      return;
    }

    try {
      const result = await validationEngine.validateInput(input, value);
      const key = input.getKey ? input.getKey() : '';

      if (result.isValid) {
        const newErrors = { ...errors };

        delete newErrors[key];
        setErrors(newErrors);
      } else {
        setErrors({
          ...errors,
          [key]: result.errors
        });
      }
    } catch (error) {
      console.error('[EditFormInputs] Validation error:', error);
    }
  };

  const doValidate = async (
    currentInputs: any[],
    currentData: Record<string, any>,
    validationEngine: any,
    validationObserver: any,
    emit: any,
    setErrors: (errors: Record<string, string[]>) => void
  ): Promise<void> => {
    // Try using validationObserver if available
    if (validationObserver && typeof validationObserver.validateWithInfo === 'function') {
      try {
        const params = await validationObserver.validateWithInfo();
        const errObj = params && params.errors ? params.errors : {};
        const errors = Object.keys(errObj).filter(k => Array.isArray(errObj[k]) && errObj[k].length > 0);
        const firstErrorKey = errors[0];

        if (firstErrorKey) {
          try {
            emit('activate-error-field', firstErrorKey);
          } catch (e) { /* noop */ }
        }

        return;
      } catch (e) {
        // Fallback to internal engine
      }
    }

    // Internal validation engine fallback
    try {
      const { valid, errors } = await validationEngine.validateForm(currentInputs || [], currentData || {});

      setErrors(errors || {});
    } catch (e) {
      console.error('[EditFormInputs] doValidate error:', e);
    }
  };

  return {
    validateInput,
    doValidate
  };
}
