import { computed, ref, watch, type Ref } from 'vue';

export interface ErrorApiDeps {
  /** Every error the form holds (client + server, own and inherited), whether shown or not. */
  errors: Ref<Record<string, string[]>>;
  /** Fields the user left, or that validate()/submit() covered. */
  touched: Ref<Record<string, true>>;
  /** Held server errors: always shown, they are the answer to something the user did. */
  serverErrors: () => Record<string, string[]>;
  /** `validation.showErrors`: 'touched' (default) gates the display, 'always' shows everything. */
  showErrors: () => 'touched' | 'always' | undefined;
}

/**
 * Validation always runs; THIS decides what the user sees. An error is visible when its field
 * was touched, or the server reported it, or `showErrors` is 'always'. Once an error has been
 * shown it stays until it is fixed (no flicker when a later pass finds it again), and a new
 * record / a reset forgets what was shown.
 */
export function createErrorApi(deps: ErrorApiDeps) {
  const { errors, touched, serverErrors, showErrors } = deps;
  const keyOf = (input: any) => (input && input.getKey ? input.getKey() : '');

  // Replaced, never mutated in place.
  const shown = ref<Record<string, true>>({});

  const gateOpen = (key: string): boolean =>
    showErrors() === 'always' || !!touched.value[key] || !!(serverErrors()[key] && serverErrors()[key].length > 0);

  const stop = watch(
    [errors, touched, () => showErrors(), () => serverErrors()],
    () => {
      const next: Record<string, true> = {};
      let changed = false;

      for (const [key, msgs] of Object.entries(errors.value)) {
        if (msgs && msgs.length > 0 && (shown.value[key] || gateOpen(key))) {
          next[key] = true;

          if (!shown.value[key]) {
            changed = true;
          }
        }
      }

      // A key that no longer has an error is fixed: it is forgotten.
      if (changed || Object.keys(next).length !== Object.keys(shown.value).length) {
        shown.value = next;
      }
    },
    { flush: 'sync', immediate: true }
  );

  const visibleErrors = computed<Record<string, string[]>>(() => {
    const visible: Record<string, string[]> = {};

    for (const [key, msgs] of Object.entries(errors.value)) {
      if (msgs && msgs.length > 0 && (shown.value[key] || gateOpen(key))) {
        visible[key] = msgs;
      }
    }

    return visible;
  });

  return {
    visibleErrors,
    /** Forget what was shown (a reset, or another record was loaded). */
    clearShown(): void {
      shown.value = {};
    },
    stop,
    hasErrors(input: any): boolean {
      const errs = visibleErrors.value[keyOf(input)];

      return !!(errs && errs.length > 0);
    },
    getErrorMessage(input: any): string {
      const errs = visibleErrors.value[keyOf(input)];

      return errs ? errs[0] : '';
    }
  };
}
