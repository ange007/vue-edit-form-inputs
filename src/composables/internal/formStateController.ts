import { cloneDeep, isEqual } from '../../utils/object';
import { ref, shallowRef, computed, nextTick, type Ref } from 'vue';
import { focusFirstInvalidIn } from '../../utils/form/focusFirstInvalid';

/**
 * Form-level lock. `busy` (saving) locks like `disabled` and adds `aria-busy` on the form;
 * `readonly` keeps the values readable/selectable but not editable. Each flag only ADDS a
 * lock: a field's own schema `disabled`/`readonly` still applies when the form flag is false.
 */
export interface FormLock {
  disabled: boolean;
  readonly: boolean;
  busy: boolean;
}

/** Per-field state. `valid` reads the merged client + server errors. */
export interface FieldMeta {
  touched: boolean;
  dirty: boolean;
  valid: boolean;
}

export type FormValidationResult = { valid: boolean; errors: Record<string, string[]> };

/**
 * What a nested form (an EditFormInputs inside a Section/Tabs/List/...) registers with its
 * parent, so the parent's validate()/reset()/setErrors()/fieldMeta cover the fields the
 * nested form renders.
 */
export interface FormStateChild {
  validate(): Promise<FormValidationResult>;
  resetState(): void;
  receiveErrors(errors: Record<string, string[]>): void;
  getErrors(): Record<string, string[]>;
  getMeta(): Record<string, FieldMeta>;
  /** True while the child sits under a field the parent hides (its `visible` condition). */
  isHidden?(): boolean;
  /** Keys of every field this nested form (and the forms below it) renders. */
  getKnownKeys?(): string[];
}

export interface FormStateControllerDeps {
  formStore: any;
  mergedOptions: any;
  /** The merged (client + server) errors the template shows. */
  errors: Ref<Record<string, string[]>>;
  externalErrors: Ref<Record<string, string[]>>;
  /** Set on a user edit, cleared by reset; the "pristine" test for re-basing. */
  userEdited: Ref<boolean>;
  /** Server errors a parent form forwarded (the whole map; only own keys are shown). */
  inheritedErrors: Ref<Record<string, string[]>>;
  validateInputs: () => Promise<FormValidationResult>;
  /** Resolves once the lazy components the schema uses have loaded and their nested forms have registered. */
  whenLoaded?: () => Promise<void>;
  clearExternalErrors: () => void;
  /** Drop validations still waiting on a debounce timer (reset / loading another record). */
  cancelPendingValidation?: () => void;
  /** Forget which errors were already shown (reset / loading another record). */
  clearShownErrors?: () => void;
}

/** `undefined`, `null` and `''` are one "empty" for dirty: an input that normalises an
 *  untouched value to '' must not make the field dirty. */
const isEmpty = (v: any) => v === undefined || v === null || v === '';
const sameValue = (a: any, b: any) => (isEmpty(a) && isEmpty(b)) || isEqual(a, b);

/**
 * Owns the form-level state: touched / dirty / baseline, the lock, submit and reset, nested forms (children),
 * and the schema-defaults announcement (`runAsDefaults`).
 */
export function createFormStateController(deps: FormStateControllerDeps) {
  const {
    formStore,
    mergedOptions,
    errors,
    externalErrors,
    inheritedErrors,
    userEdited,
    validateInputs,
    whenLoaded,
    clearExternalErrors,
    cancelPendingValidation,
    clearShownErrors
  } = deps;

  // Replaced, never mutated in place.
  const touched = ref<Record<string, true>>({});
  // The reset baseline (FormStore.initialData) mirrored into a ref so `dirty` is reactive.
  const baseline = shallowRef<Record<string, any>>(formStore.getInitialData());
  const children = shallowRef<FormStateChild[]>([]);
  const isSubmitting = ref(false);

  const lock = computed<FormLock>(() => {
    const raw = typeof mergedOptions.lock === 'function' ? mergedOptions.lock() || {} : {};

    return { disabled: !!raw.disabled, readonly: !!raw.readonly, busy: !!raw.busy };
  });
  const isLocked = () => lock.value.disabled || lock.value.readonly || lock.value.busy;

  const rebase = (data?: Record<string, any>) => {
    formStore.setInitialData(data !== undefined ? data : formStore.getData());
    baseline.value = formStore.getInitialData();
  };

  /** Make the current value of these keys part of the baseline (schema defaults): not dirty, restored by reset(). */
  const rebaseKeys = (keys: string[]) => {
    const next = formStore.getInitialData();
    const data = formStore.getData() || {};

    for (const key of keys) {
      next[key] = cloneDeep(data[key]);
    }

    formStore.setInitialData(next);
    baseline.value = formStore.getInitialData();
  };

  // Schema defaults: the form that wrote them takes them as baseline and tells the forms above it, which
  // must read what arrives while `runAsDefaults` runs as baseline too, not as a user edit.
  let applyingDefaults = 0;
  let defaultsParent: { runAsDefaults(fn: () => void): void } | null = null;

  const runAsDefaults = (fn: () => void): void => {
    const run = () => {
      applyingDefaults++;

      try {
        fn();
      } finally {
        applyingDefaults--;
      }
    };

    if (defaultsParent) {
      defaultsParent.runAsDefaults(run);
    } else {
      run();
    }
  };

  const setDefaultsParent = (parent: { runAsDefaults(fn: () => void): void } | null): void => {
    defaultsParent = parent;
  };

  const isApplyingDefaults = (): boolean => applyingDefaults > 0;

  const announceDefaults = (keys: string[]): void => {
    rebaseKeys(keys);

    if (defaultsParent) {
      defaultsParent.runAsDefaults(() => mergedOptions.onDataChange?.(formStore.getData()));
    } else {
      mergedOptions.onDataChange?.(formStore.getData());
    }
  };

  const fieldKeys = (): string[] => {
    const keys = new Set<string>();

    for (const input of formStore.getInputs()) {
      const key = input && input.getKey ? input.getKey() : '';
      const structure = input && typeof input.isStructure === 'function' && input.isStructure();

      if (key && !structure) {
        keys.add(String(key));
      }
    }

    return Array.from(keys);
  };

  /** The structure inputs (List, Tabs, ...): their own errors (a list shorter than min) show once validate() ran. */
  const structureKeys = (): string[] => {
    const keys = new Set<string>();

    for (const input of formStore.getInputs()) {
      const key = input && input.getKey ? input.getKey() : '';
      const structure = input && typeof input.isStructure === 'function' && input.isStructure();

      if (key && structure) {
        keys.add(String(key));
      }
    }

    return Array.from(keys);
  };

  const markTouched = (key: string | string[]) => {
    const keys = (Array.isArray(key) ? key : [key]).filter(k => k && !touched.value[k]);

    if (keys.length === 0) {
      return;
    }

    const next = { ...touched.value };

    for (const k of keys) {
      next[k] = true;
    }

    touched.value = next;
  };

  const childCount = (): number => children.value.length;

  const visibleChildren = () => children.value.filter(c => !(c.isHidden && c.isHidden()));

  /** Keys of every input of this form, structures included, and of the nested forms below. */
  const knownKeys = (): string[] => {
    const keys = new Set<string>();

    for (const input of formStore.getInputs()) {
      const key = input && input.getKey ? input.getKey() : '';

      if (key) {
        keys.add(String(key));
      }
    }

    for (const child of children.value) {
      for (const key of child.getKnownKeys ? child.getKnownKeys() : []) {
        keys.add(key);
      }
    }

    return Array.from(keys);
  };

  /** False while a visible nested form has an error: the root's isValid covers them. */
  const childrenValid = (): boolean => visibleChildren().every(c => Object.keys(c.getErrors() || {}).length === 0);

  const fieldMeta = computed<Record<string, FieldMeta>>(() => {
    const data = formStore.getData() || {};
    const base = baseline.value || {};
    const merged = errors.value;
    const meta: Record<string, FieldMeta> = {};
    const keys = new Set<string>([
      ...fieldKeys(),
      ...Object.keys(data),
      ...Object.keys(base),
      ...Object.keys(touched.value),
      ...Object.keys(merged)
    ]);

    for (const key of keys) {
      meta[key] = {
        touched: !!touched.value[key],
        dirty: !sameValue(data[key], base[key]),
        valid: !(merged[key] && merged[key].length > 0)
      };
    }

    // A nested form's fields: touched/dirty if either side says so, valid only if both do.
    for (const child of visibleChildren()) {
      for (const [key, m] of Object.entries(child.getMeta())) {
        const own = meta[key];

        meta[key] = own
          ? { touched: own.touched || m.touched, dirty: own.dirty || m.dirty, valid: own.valid && m.valid }
          : { ...m };
      }
    }

    return meta;
  });

  const isDirty = computed(() => Object.values(fieldMeta.value).some(m => m.dirty));
  const isTouched = computed(() => Object.values(fieldMeta.value).some(m => m.touched));

  const getFieldMeta = (key: string): FieldMeta =>
    fieldMeta.value[key] || { touched: !!touched.value[key], dirty: false, valid: true };

  /** Mark every field touched, then validate this form and every visible nested form. */
  const validate = async (): Promise<FormValidationResult> => {
    // A lazy List has no rows registered until it has loaded: judging earlier would skip their rules.
    await whenLoaded?.();
    markTouched([...fieldKeys(), ...structureKeys()]);

    const own = await validateInputs();
    const nested = await Promise.all(visibleChildren().map(c => c.validate()));
    const all: Record<string, string[]> = { ...own.errors };
    let valid = own.valid;

    for (const result of nested) {
      valid = valid && result.valid;

      for (const [key, msgs] of Object.entries(result.errors || {})) {
        if (!all[key]) {
          all[key] = msgs;
        }
      }
    }

    return { valid: valid && Object.keys(all).length === 0, errors: all };
  };

  const getRoot = (): Element | null =>
    (typeof mergedOptions.getRootElement === 'function' ? mergedOptions.getRootElement() : null) || null;

  /** Wait for the errors to render, then focus the first invalid control (document order). */
  const focusFirstInvalid = async (root?: Element | null): Promise<boolean> => {
    await whenLoaded?.();
    await nextTick();

    return focusFirstInvalidIn(root || getRoot());
  };

  /**
   * validate(); when valid, hand the data to `onSubmit` (the component emits `submit`) and
   * resolve true. When invalid: `onInvalid(errors)` (the component emits `invalid`), focus the
   * first invalid field, resolve false. A busy form, or a submit already in flight, resolves
   * false without validating, so a double click cannot submit twice.
   */
  const submit = async (): Promise<boolean> => {
    if (lock.value.busy || isSubmitting.value) {
      return false;
    }

    isSubmitting.value = true;
    // Server errors describe the previous attempt: a new submit starts clean. The nested forms
    // are told now, not on the next watcher flush.
    clearExternalErrors();
    forwardErrorsToChildren();

    try {
      const result = await validate();

      if (!result.valid) {
        mergedOptions.onInvalid?.(result.errors);
        await focusFirstInvalid();

        return false;
      }

      mergedOptions.onSubmit?.(formStore.getData());

      return true;
    } finally {
      isSubmitting.value = false;
    }
  };

  /** Clear touched, client and server errors; the next external data becomes the baseline. */
  const resetState = () => {
    for (const child of children.value) {
      child.resetState();
    }

    touched.value = {};
    cancelPendingValidation?.();
    clearShownErrors?.();
    formStore.clearErrors();
    clearExternalErrors();
    userEdited.value = false;
  };

  /**
   * Restore the baseline (or `snapshot`, which becomes the new baseline). Clears touched,
   * dirty, client and server errors in this form and its nested forms, then reports the data
   * through `onDataChange` so a parent's v-model follows. With an empty baseline the inputs'
   * defaults are restored (FormStore.resetForm) and become the baseline.
   */
  const reset = (snapshot?: Record<string, any>) => {
    resetState();

    if (snapshot && typeof snapshot === 'object') {
      formStore.setInitialData(snapshot);
    }

    formStore.resetForm();
    rebase();
    mergedOptions.onDataChange?.(formStore.getData());
  };

  /** The legacy resetForm() (no emit) must leave the form pristine too. */
  const afterLegacyReset = () => {
    touched.value = {};
    cancelPendingValidation?.();
    clearShownErrors?.();
    userEdited.value = false;
    rebase();
  };

  /**
   * The parent replaced the model: while nothing was edited, that model is the new baseline
   * and a new record, so nothing is touched yet (a re-used modal must not open the next
   * record red after a failed submit of the previous one).
   */
  const onExternalSync = () => {
    if (!userEdited.value) {
      rebase();
      touched.value = {};
      cancelPendingValidation?.();
      clearShownErrors?.();
      // The errors still describe the previous record: find the new record's own (they stay
      // hidden until its fields are touched).
      void validateInputs();
    }
  };

  /**
   * A user edit makes the form dirty. It does NOT touch the field: touched means "left the
   * field" (blur) or "covered by validate()", so a message never appears mid-typing.
   */
  const onUserChange = (_keys: string[]) => {
    userEdited.value = true;
  };

  /** Server errors for the nested forms' fields: each gets the keys it renders. */
  const forwardErrorsToChildren = () => {
    for (const child of children.value) {
      child.receiveErrors(externalErrors.value);
    }
  };

  const registerChild = (child: FormStateChild): (() => void) => {
    children.value = [...children.value, child];
    child.receiveErrors(externalErrors.value);

    return () => {
      children.value = children.value.filter(c => c !== child);
    };
  };

  /** This form as a nested form of a parent (see FormStateChild). */
  const asChild = (isHidden?: () => boolean): FormStateChild => ({
    validate,
    resetState: () => {
      resetState();
      inheritedErrors.value = {};
    },
    receiveErrors: map => {
      inheritedErrors.value = { ...(map || {}) };
    },
    getErrors: () => errors.value,
    getMeta: () => fieldMeta.value,
    getKnownKeys: knownKeys,
    isHidden
  });

  return {
    lock,
    isLocked,
    touched,
    fieldMeta,
    isDirty,
    isTouched,
    isSubmitting,
    getFieldMeta,
    markTouched,
    rebase,
    rebaseKeys,
    runAsDefaults,
    setDefaultsParent,
    isApplyingDefaults,
    announceDefaults,
    fieldKeys,
    structureKeys,
    knownKeys,
    childrenValid,
    childCount,
    validate,
    submit,
    reset,
    resetState,
    focusFirstInvalid,
    afterLegacyReset,
    onExternalSync,
    onUserChange,
    registerChild,
    forwardErrorsToChildren,
    asChild
  };
}

export type FormStateController = ReturnType<typeof createFormStateController>;
