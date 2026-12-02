import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ref } from 'vue';
import { createValueController } from '../../../src/composables/internal/valueController';
import { createValidationEngine } from '../../../src/core/ValidationEngine';
import { createValidationController } from '../../../src/composables/internal/validationController';

const DEBOUNCE_DELAY = 300;

function makeInput(key: string, validation: any[] = []) {
  return {
    schema: { key, validation },
    getKey: () => key,
    getValidationRules: () => validation
  };
}

function makeStore() {
  // updateData mirrors FormStore.updateData (direct assignment per key).
  const data: Record<string, any> = {};
  const inputs: any[] = [];
  const store: any = {
    data,
    inputs,
    updateData: (key: string, value: any) => {
      data[key] = value;
    },
    getData: () => data,
    getDataValue: (key: string) => data[key],
    findInput: (key: string) => inputs.find((i: any) => i.getKey() === key)
  };
  return store;
}

describe('keystroke performance: debounced per-field validation on change', () => {
  let store: any;
  let engine: any;
  let validateInputs: any;
  let scheduleFieldValidation: any;
  let ctrl: any;

  const makeCtrl = (extra: Record<string, any> = {}, mergedExtra: Record<string, any> = {}) =>
    createValueController({
      formStore: store,
      mergedOptions: {
        autoValidate: true,
        validation: { validateOnChange: true, debounceDelay: DEBOUNCE_DELAY },
        ...mergedExtra
      },
      hasChanges: ref(false),
      isFlatten: ref(true),
      currentLang: ref('en'),
      inputLanguages: ref<Record<string, string>>({}),
      validateInputs,
      scheduleFieldValidation,
      handleError: vi.fn(),
      ...extra
    } as any);

  beforeEach(() => {
    vi.useFakeTimers();

    store = makeStore();
    engine = createValidationEngine();
    validateInputs = vi.fn();
    scheduleFieldValidation = vi.fn();
    ctrl = makeCtrl();
  });

  afterEach(() => {
    engine.destroy();
    vi.useRealTimers();
  });

  it('a keystroke (flatten-mode write) schedules only the changed field, never the full-form validateInputs', () => {
    const input = makeInput('name', ['required']);
    store.inputs.push(input);

    ctrl.onInput('a', input, 0);

    expect(validateInputs).not.toHaveBeenCalled();
    expect(scheduleFieldValidation).toHaveBeenCalledTimes(1);
    expect(scheduleFieldValidation).toHaveBeenCalledWith(['name']);
  });

  it('a keystroke through the non-flatten write path also schedules the one field', () => {
    const input = makeInput('name', ['required']);
    store.inputs.push(input);

    (ctrl as any).updateInputData('name', 'a');

    expect(validateInputs).not.toHaveBeenCalled();
    expect(scheduleFieldValidation).toHaveBeenCalledWith(['name']);
  });

  it('a multilang keystroke schedules the whole field (validated with the merged value at fire time)', () => {
    store.updateData('name', { en: 'old-en', uk: 'old-uk' });
    const input = makeInput('name');
    store.inputs.push(input);

    const multilangCtrl = makeCtrl({}, { schemaParser: { isMultiLang: true } });

    multilangCtrl.onInput('new-en', input, 0);

    expect(validateInputs).not.toHaveBeenCalled();
    expect(scheduleFieldValidation).toHaveBeenCalledTimes(1);
    expect(scheduleFieldValidation).toHaveBeenCalledWith(['name']);
    expect(store.data.name).toEqual({ en: 'new-en', uk: 'old-uk' });
  });

  it('a structural multi-key change schedules each changed field, still not the full form', () => {
    ctrl.onInputBase({ a: 1, b: 2 });

    expect(validateInputs).not.toHaveBeenCalled();
    expect(scheduleFieldValidation).toHaveBeenCalledWith(['a', 'b']);
  });

  describe('through the validation controller', () => {
    const build = () => {
      const errorsMap: Record<string, string[]> = {};
      const formStore: any = {
        ...store,
        getInputs: () => store.inputs,
        getErrors: () => errorsMap,
        setErrors: vi.fn(),
        setFieldErrors: (k: string, e: string[]) => {
          if (e.length) {
            errorsMap[k] = e;
          } else {
            delete errorsMap[k];
          }
        },
        clearErrors: vi.fn()
      };
      const validation = createValidationController({
        formStore,
        validationEngine: engine,
        logger: { warn: vi.fn(), info: vi.fn() },
        mergedOptions: { validation: { enabled: true, debounceDelay: DEBOUNCE_DELAY } },
        isValidating: ref(false),
        handleError: vi.fn()
      });

      return { validation, formStore };
    };

    it('rapid keystrokes coalesce: one debounced run, one field validation, not a full-form one', async () => {
      const input = makeInput('name', ['required']);
      store.inputs.push(input);
      const { validation } = build();
      const validateInput = vi.spyOn(engine, 'validateInput');
      const validateForm = vi.spyOn(engine, 'validateForm');

      for (const v of ['a', 'ab', 'abc']) {
        store.data.name = v;
        validation.scheduleFieldValidation('name');
      }

      expect(validateInput).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(DEBOUNCE_DELAY);

      expect(validateInput).toHaveBeenCalledTimes(1);
      expect(validateInput.mock.calls[0][1]).toBe('abc');
      expect(validateForm).not.toHaveBeenCalled();
    });
  });
});
