import { computed, ref } from 'vue';
import { adaptServerErrors } from '../../utils/serverErrors';

export interface ServerErrorsDeps {
  formStore: any;
  mergedOptions: any;
  /** Keys of every field the nested forms below this one render (late-bound: the form-state controller is built after this). */
  knownKeys: () => string[];
  /** Are the visible nested forms valid? (late-bound, same reason) */
  childrenValid: () => boolean;
}

const isInputObject = (v: any): boolean => !!v && typeof v === 'object' && typeof v.getKey === 'function';

const keyOf = (input: any): string => {
  try {
    return String((input && input.getKey && input.getKey()) || '');
  } catch {
    return '';
  }
};

const normalizeErrors = (e: Record<string, any> = {}): Record<string, string[]> => {
  const out: Record<string, string[]> = {};

  for (const [key, raw] of Object.entries(e || {})) {
    const msgs = Array.isArray(raw) ? raw : [raw];
    const strings = msgs.map(String).filter(s => s !== '');

    if (strings.length > 0) {
      out[key] = strings;
    }
  }

  return out;
};

/**
 * Owns the two server-error channels (own and inherited from a parent form) and merges them with the
 * client errors of the store into `errors` / `isValid`; also the set/clear functions behind `setErrors`.
 */
export function createServerErrors(deps: ServerErrorsDeps) {
  const { formStore, mergedOptions, knownKeys, childrenValid } = deps;

  // Server (422) errors are held in their own ref, NOT merged into formStore.
  // Client validation overwrites the whole store map (`setErrors(result.errors)`),
  // so merging in would let a re-validation silently drop what the server said.
  const externalErrors = ref<Record<string, string[]>>({});
  // Server errors a parent form forwarded to this nested form (the parent's whole
  // map); only the keys of this form's own fields are shown/held here.
  const inheritedErrors = ref<Record<string, string[]>>({});

  const ownFieldKeys = computed(
    () => new Set(formStore.getInputs().map((input: any) => (input && input.getKey ? String(input.getKey()) : '')))
  );

  // A server error is "assigned" when a field of this form or of a nested form renders its key.
  const isAssignedKey = (key: string): boolean => ownFieldKeys.value.has(key) || knownKeys().includes(key);

  // Every held server error: this form's own + the inherited ones for its fields. Only errors
  // some field shows: an unmatched key cannot be fixed by editing, so it must not make the form
  // invalid (see `unassignedErrors`).
  const heldServerErrors = (): Record<string, string[]> => {
    const held: Record<string, string[]> = {};

    for (const [key, msgs] of Object.entries(inheritedErrors.value)) {
      if (ownFieldKeys.value.has(key)) {
        held[key] = msgs;
      }
    }

    for (const [key, msgs] of Object.entries(externalErrors.value)) {
      if (isAssignedKey(key)) {
        held[key] = msgs;
      }
    }

    return held;
  };

  // Server errors whose key no field renders (`rows.1.cell`, a typo, a field the schema does not
  // have): shown as form-level messages, never counted in errors/isValid. Cleared by the next
  // submit()/setErrors()/clearErrors()/reset().
  const unassignedErrors = computed<Record<string, string[]>>(() => {
    const out: Record<string, string[]> = {};

    for (const [key, msgs] of Object.entries(externalErrors.value)) {
      if (msgs && msgs.length > 0 && !isAssignedKey(key)) {
        out[key] = [...msgs];
      }
    }

    return out;
  });
  const unassignedMessages = computed<string[]>(() => {
    const all: string[] = [];

    for (const msgs of Object.values(unassignedErrors.value)) {
      for (const m of msgs) {
        if (!all.includes(m)) {
          all.push(m);
        }
      }
    }

    return all;
  });

  // Internal (client-validation) errors + external (server) errors, keyed.
  // A key present in both shows the server message (it is the newer truth).
  const errors = computed<Record<string, string[]>>(() => {
    const merged: Record<string, string[]> = { ...formStore.getErrors() };

    for (const [key, msgs] of Object.entries(heldServerErrors())) {
      if (msgs && msgs.length > 0) {
        merged[key] = [...msgs];
      }
    }

    return merged;
  });
  // Own errors and, since the root must tell the truth, those of the visible nested forms.
  const isValid = computed(() => Object.keys(errors.value).length === 0 && childrenValid());

  const setExternalErrors = (e: Record<string, any> = {}) => {
    externalErrors.value = normalizeErrors(e);
  };

  const clearExternalErrors = () => {
    externalErrors.value = {};
  };

  /** Clear the server error of one field (an input object or a field key). */
  const clearExternalErrorForInput = (input: any) => {
    const key = isInputObject(input) ? keyOf(input) : String(input || '');

    if (!key || !(key in externalErrors.value)) {
      return;
    }

    const next = { ...externalErrors.value };

    delete next[key];
    externalErrors.value = next;
  };

  /** Replace the server-side (422) errors. What counts as a validation error is decided by the
   *  `errorAdapter` option (default: Laravel - a `{ field: [msg] }` map, a `{ errors: ... }` body, or an
   *  Axios/Fetch error/response holding one; also JSON:API, RFC 7807 and zod issues when chosen).
   *  Anything else (a network error, a 500, an Error) is not a validation error: nothing is shown and
   *  the held errors are left as they were. Returns whether validation errors were found. */
  const setErrors = (e: any, ...rest: any[]): boolean => {
    const found = adaptServerErrors(mergedOptions.errorAdapter, e, rest);

    if (found === null) {
      return false;
    }

    setExternalErrors(found);

    return true;
  };

  return {
    externalErrors,
    inheritedErrors,
    heldServerErrors,
    unassignedErrors,
    unassignedMessages,
    errors,
    isValid,
    setExternalErrors,
    clearExternalErrors,
    clearExternalErrorForInput,
    setErrors,
    /** Drop every server-side error. Alias of clearExternalErrors. */
    clearErrors: clearExternalErrors
  };
}

export type ServerErrors = ReturnType<typeof createServerErrors>;
