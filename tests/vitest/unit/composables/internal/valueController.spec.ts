import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ref } from 'vue';
import { createValueController } from '../../../../../src/composables/internal/valueController';

function makeStore(initial: Record<string, any> = {}) {
  const data: Record<string, any> = { ...initial };

  return {
    data,
    updateData: vi.fn((key: string, value: any) => { data[key] = value; }),
    getData: () => data,
    getDataValue: (key: string) => data[key],
    mergeData: (patch: Record<string, any>) => {
      Object.assign(data, patch);
    }
  };
}

function makeInput(key: string, multiLang = false) {
  return {
    schema: { key, multiLang },
    getKey: () => key
  };
}

describe('createValueController', () => {
  let deps: any;
  let ctrl: any;
  let store: any;

  beforeEach(() => {
    store = makeStore();
    deps = {
      formStore: store,
      mergedOptions: { autoValidate: false, autoSave: false, validation: {} },
      hasChanges: ref(false),
      isFlatten: ref(true),
      currentLang: ref('en'),
      inputLanguages: ref<Record<string, string>>({}),
      validateInputs: vi.fn(),
      autoSaveData: vi.fn(),
      handleError: vi.fn()
    };
    ctrl = createValueController(deps);
  });

  describe('updateData', () => {
    it('writes each key via per-key formStore.updateData (regression: no _.merge)', () => {
      ctrl.updateData({ a: 1, b: 2 });

      expect(store.updateData).toHaveBeenCalledWith('a', 1);
      expect(store.updateData).toHaveBeenCalledWith('b', 2);
      expect(deps.hasChanges.value).toBe(true);
    });

    it('fires onDataChange callback when provided', () => {
      const onDataChange = vi.fn();

      deps.mergedOptions.onDataChange = onDataChange;
      ctrl.updateData({ a: 1 });
      expect(onDataChange).toHaveBeenCalledWith({ a: 1 });
    });

    it('triggers validation only when autoValidate + validateOnChange are set', () => {
      deps.mergedOptions.autoValidate = true;
      deps.mergedOptions.validation.validateOnChange = true;
      ctrl.updateData({ a: 1 });
      expect(deps.validateInputs).toHaveBeenCalled();
    });

    it('routes errors through handleError', () => {
      store.updateData = vi.fn(() => {
        throw new Error('boom');
      });
      ctrl.updateData({ a: 1 });
      expect(deps.handleError).toHaveBeenCalled();
    });
  });

  describe('onInput', () => {
    it('flatten mode: writes value at top-level key', () => {
      ctrl.onInput('hello', makeInput('title'), 0);
      expect(store.updateData).toHaveBeenCalledWith('title', 'hello');
    });

    it('normalizes DOM event target.value', () => {
      ctrl.onInput({ target: { value: 'x' } }, makeInput('title'), 0);
      expect(store.updateData).toHaveBeenCalledWith('title', 'x');
    });

    it('multiLang schema: preserves other languages, updates current lang slot', () => {
      store = makeStore({ title: { en: 'old-en', uk: 'old-uk' } });
      deps.formStore = store;
      deps.currentLang.value = 'uk';
      ctrl = createValueController(deps);
      ctrl.onInput('new-uk', makeInput('title', true), 0);
      expect(store.updateData).toHaveBeenCalledWith('title', { en: 'old-en', uk: 'new-uk' });
    });

    it('multiLang schema: full multilang object replaces value entirely', () => {
      const full = { en: 'a', uk: 'б' };

      ctrl.onInput(full, makeInput('title', true), 0);
      expect(store.updateData).toHaveBeenCalledWith('title', full);
    });
  });

  describe('onInputBase', () => {
    it('spreads structure-emitted patch via per-key updateData (never _.merge)', () => {
      ctrl.onInputBase({ a: 1, b: [1, 2] });
      expect(store.updateData).toHaveBeenCalledWith('a', 1);
      expect(store.updateData).toHaveBeenCalledWith('b', [1, 2]);
    });

    it('ignores non-object payload', () => {
      ctrl.onInputBase(null);
      ctrl.onInputBase('str');
      expect(store.updateData).not.toHaveBeenCalled();
    });
  });

  describe('syncData', () => {
    it('merges external data silently without firing onDataChange', () => {
      const onDataChange = vi.fn();

      deps.mergedOptions.onDataChange = onDataChange;
      ctrl.syncData({ a: 1 });
      expect(store.data.a).toBe(1);
      expect(onDataChange).not.toHaveBeenCalled();
    });

    it('no-op when incoming data equals current', () => {
      store = makeStore({ a: 1 });
      deps.formStore = store;
      ctrl = createValueController(deps);
      const before = { ...store.data };

      ctrl.syncData({ a: 1 });
      expect(store.data).toEqual(before);
    });
  });
});
