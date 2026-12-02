import { get } from '../../utils/object';
import type { Ref } from 'vue';
import { isVisible, type VisibilityCtx } from '../../utils/form/inputVisibility';

export interface ValidationControllerDeps {
  formStore: any;
  validationEngine: any;
  logger: any;
  mergedOptions: any;
  isValidating: Ref<boolean>;
  handleError: (err: Error, ctx: string) => void;
  /** Held server (422) errors. Merged into the validateInputs() answer so it
   *  agrees with `isValid` while one is held; never written into the form
   *  store, so clearing server errors stays a server-channel operation. */
  getExternalErrors?: () => Record<string, string[]>;
  /** The ONE visibility context of the form (what the template's v-show reads). Without it a
   *  store-backed context is built, which is what a plain form uses anyway. */
  getVisibilityCtx?: () => VisibilityCtx;
}

export interface ValidationController {
  validateInputs(): Promise<{ valid: boolean; errors: Record<string, string[]> }>;
  validateInput(key: string): Promise<{ valid: boolean; errors: string[] }>;
  /** Validate ONE field now and write its errors (or clear them) in the form store. */
  validateField(pathOrKey: string): Promise<{ valid: boolean; errors: string[] }>;
  /** A change to these fields: validate each after the debounce delay, and revalidate every field that has an error. */
  scheduleFieldValidation(keys: string | string[]): void;
  /** Drop the validations waiting on a timer and ignore the ones already running (reset, destroy). */
  cancelPending(): void;
  resetValidation(): void;
}

export function createValidationController(deps: ValidationControllerDeps): ValidationController {
  const {
    formStore,
    validationEngine,
    logger,
    mergedOptions,
    isValidating,
    handleError,
    getExternalErrors,
    getVisibilityCtx
  } = deps;

  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  // Bumped by cancelPending(): an answer computed before it is stale and is dropped, so a
  // validation that was running when the form was reset cannot bring an error back.
  let epoch = 0;
  // The newest request per field: an older answer for the same field never overwrites a newer one.
  const latest = new Map<string, number>();
  let requestCounter = 0;
  // Fields found hidden by the last pass: a field that is visible now and was hidden then has
  // never been validated, so the next pass does it.
  let hiddenKeys = new Set<string>();
  let lastNotified = '';

  const visibilityCtx = (): VisibilityCtx =>
    getVisibilityCtx
      ? getVisibilityCtx()
      : {
          getData: () => formStore.getData(),
          getInputValue: (key: string, defaultValue?: any) => formStore.getDataValue(key, defaultValue)
        };

  const enabled = () => !!mergedOptions.validation?.enabled;

  const valueOf = (key: string): any => {
    let value = formStore.getDataValue(key);

    if ((value === undefined || value === null) && key.includes('.')) {
      // A dotted key is a path into nested data, not a literal property name.
      value = get(formStore.getData(), key);
    }

    return value;
  };

  const mergedErrors = (): Record<string, string[]> => {
    const merged: Record<string, string[]> = { ...formStore.getErrors() };
    const held = getExternalErrors ? getExternalErrors() : {};

    for (const [key, msgs] of Object.entries(held)) {
      if (msgs && msgs.length > 0) {
        merged[key] = [...msgs];
      }
    }

    return merged;
  };

  // The host hears about the form's validity when it changes, not once per keystroke.
  const notifyValidity = (force = false) => {
    if (!mergedOptions.onValidationChange) {
      return;
    }

    const errors = mergedErrors();
    const signature = JSON.stringify(errors);

    if (!force && signature === lastNotified) {
      return;
    }

    lastNotified = signature;
    mergedOptions.onValidationChange(Object.keys(errors).length === 0, errors);
  };

  const validateInputs = async () => {
    if (!enabled()) {
      return { valid: true, errors: {} };
    }

    try {
      isValidating.value = true;

      // Validate through the ValidationEngine (which actually implements
      // required/email/min/pattern/cross-field rules), NOT formStore.validateForm()
      // — the latter calls input.validate(), which for built-in DefaultInputs is a
      // hard-coded no-op ({valid:true}). Route the real engine result back into the
      // store so the template's invalid-feedback surfaces.
      // Hidden inputs are skipped entirely: the template hides them with the
      // same isVisible() check, so a conditional field the user cannot see must
      // not create errors[key] and must not block isValid.
      const ctx = visibilityCtx();
      const all = formStore.getInputs();
      const inputsToValidate = all.filter((input: any) => isVisible(input, ctx));

      hiddenKeys = new Set(
        all.filter((input: any) => !inputsToValidate.includes(input)).map((input: any) => String(input.getKey()))
      );

      const runEpoch = epoch;
      // The data the conditions of a field (`visible`, `required`) read: the form's own, plus the root form's.
      const result = await validationEngine.validateForm(inputsToValidate, ctx.getData());

      // The store keeps the client result only; the server channel stays in
      // its own ref (the composable) so clearing it never touches this.
      // A reset that came in meanwhile wins: its clean form stays clean.
      if (runEpoch === epoch) {
        formStore.setErrors(result.errors);
      }

      // Answer with the same merged view `errors`/`isValid` show: a held
      // server error makes validateInputs() invalid, and its message wins for
      // a key present in both channels.
      const held = getExternalErrors ? getExternalErrors() : {};
      const merged: Record<string, string[]> = { ...result.errors };

      for (const [key, msgs] of Object.entries(held)) {
        if (msgs && msgs.length > 0) {
          merged[key] = [...msgs];
        }
      }

      const valid = result.valid && Object.keys(merged).length === 0;

      if (mergedOptions.onValidationChange) {
        lastNotified = JSON.stringify(merged);
        mergedOptions.onValidationChange(valid, merged);
      }

      return { valid, errors: merged };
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
      return await validationEngine.validateInput(input, valueOf(key), visibilityCtx().getData());
    } catch (error) {
      handleError(error as Error, 'validateInput');

      return { valid: false, errors: ['Validation error'] };
    }
  };

  /** One field against its rules and the current form data; null when it is not validated now. */
  const checkField = async (key: string, ctx: VisibilityCtx) => {
    const input = formStore.findInput(key);

    if (!input) {
      return null;
    }

    if (!isVisible(input, ctx)) {
      hiddenKeys.add(key);

      return { key, errors: [] as string[], hidden: true };
    }

    hiddenKeys.delete(key);

    const request = ++requestCounter;
    const runEpoch = epoch;

    latest.set(key, request);

    try {
      const result = await validationEngine.validateInput(input, valueOf(key), ctx.getData());

      return { key, errors: result.errors as string[], stale: runEpoch !== epoch || latest.get(key) !== request };
    } catch (error) {
      handleError(error as Error, 'validateField');

      return { key, errors: ['Validation error'], stale: runEpoch !== epoch || latest.get(key) !== request };
    }
  };

  const writeChecked = (checked: { key: string; errors: string[]; stale?: boolean } | null) => {
    if (checked && !checked.stale) {
      formStore.setFieldErrors(checked.key, checked.errors);
    }
  };

  const validateField = async (pathOrKey: string) => {
    const key = String(pathOrKey || '');

    if (!enabled()) {
      return { valid: true, errors: [] as string[] };
    }

    if (!key || !formStore.findInput(key)) {
      logger.warn('useEditFormInputs', `Input with key '${key}' not found`);

      return { valid: true, errors: [] as string[] };
    }

    // A pending debounced check of this field is superseded by this one.
    clearTimer(key);

    const checked = await checkField(key, visibilityCtx());

    writeChecked(checked);
    notifyValidity();

    return { valid: !checked || checked.errors.length === 0, errors: checked ? checked.errors : [] };
  };

  /**
   * A change to `key`: revalidate it, and every field that has an error right now (a change to
   * `password` must be able to clear the error on `password_confirmation`: same, confirmed,
   * required_if). Hidden fields are skipped and lose their errors; a field a change just made
   * visible is validated for the first time.
   */
  const revalidateAfterChange = async (key: string) => {
    if (!enabled()) {
      return;
    }

    try {
      const ctx = visibilityCtx();
      const targets = new Set<string>([key, ...Object.keys(formStore.getErrors())]);

      for (const hidden of Array.from(hiddenKeys)) {
        targets.add(hidden);
      }

      const checks = await Promise.all(Array.from(targets).map(target => checkField(target, ctx)));

      for (const checked of checks) {
        writeChecked(checked);
      }

      notifyValidity();
    } catch (error) {
      handleError(error as Error, 'validateField');
    }
  };

  function clearTimer(key: string) {
    const timer = timers.get(key);

    if (timer !== undefined) {
      clearTimeout(timer);
      timers.delete(key);
    }
  }

  const scheduleFieldValidation = (keys: string | string[]) => {
    const delay = mergedOptions.validation?.debounceDelay ?? 300;

    for (const key of (Array.isArray(keys) ? keys : [keys]).map(String).filter(Boolean)) {
      clearTimer(key);
      timers.set(
        key,
        setTimeout(() => {
          timers.delete(key);
          void revalidateAfterChange(key);
        }, delay)
      );
    }
  };

  const cancelPending = () => {
    for (const timer of timers.values()) {
      clearTimeout(timer);
    }

    timers.clear();
    latest.clear();
    epoch++;
  };

  const resetValidation = () => {
    try {
      cancelPending();
      formStore.clearErrors();
      logger.info('useEditFormInputs', 'Validation reset');
    } catch (error) {
      handleError(error as Error, 'resetValidation');
    }
  };

  return { validateInputs, validateInput, validateField, scheduleFieldValidation, cancelPending, resetValidation };
}
