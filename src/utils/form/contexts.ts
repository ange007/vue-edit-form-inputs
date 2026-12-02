import type { Ref } from 'vue';
import type { LangCtx, LangMode } from './inputValue';

export interface FormContextsDeps {
  formStore: any;
  mergedOptions: any;
  currentLang: Ref<string>;
  inputLanguages: Ref<Record<string, string>>;
  /** Late-bound: the input accessors are built after the controllers that read these contexts. */
  getInputValue: (key: string, defaultValue?: any) => any;
}

/**
 * The context objects every pure helper reads (language, props, value, visibility). Built per call so they
 * see the current refs and options; holds no state of its own.
 */
export function createFormContexts(deps: FormContextsDeps) {
  const { formStore, mergedOptions, currentLang, inputLanguages, getInputValue } = deps;

  const langMode = (): LangMode =>
    typeof mergedOptions.getLangMode === 'function' ? mergedOptions.getLangMode() : 'field';

  // The language context of every pure helper (props, value pick, value write, the switch and the mark).
  const langCtx = (): LangCtx => ({
    isMultiLangMode: !!mergedOptions.schemaParser?.isMultiLang,
    langMode: langMode(),
    currentLang: currentLang.value,
    inputLanguages: inputLanguages.value,
    langList: (typeof mergedOptions.getLangList === 'function' ? mergedOptions.getLangList() : null) || undefined
  });

  // A per-field language choice exists only in an ordinary form; in a multilingual form (or below a section) the language is not the field's to choose.
  const isOrdinaryLangForm = (): boolean => langMode() === 'field' && !mergedOptions.schemaParser?.isMultiLang;

  const rootData = (): Record<string, any> | null => {
    const root = typeof mergedOptions.getAllFormData === 'function' ? mergedOptions.getAllFormData() : null;

    return root && typeof root === 'object' ? root : null;
  };

  // The ONE visibility context (template v-show, validation, clearHidden): a key the form holds
  // reads from its own store; otherwise from the root form's data a structure handed down
  // (a field inside a tab whose visibility depends on a field outside the tabs).
  const visibilityCtx = () => ({
    getData: () => {
      const root = rootData();

      return root ? { ...root, ...formStore.getData() } : formStore.getData();
    },
    getInputValue: (key: string, defaultValue?: any) => {
      if (key in formStore.getData()) {
        return formStore.getDataValue(key, defaultValue);
      }

      const root = rootData();

      return root && key in root ? root[key] : formStore.getDataValue(key, defaultValue);
    }
  });

  const propsCtx = () => ({
    ...langCtx(),
    // `disabled` / `readonly` / `required` as conditions read the form data (reactive: the render tracks it)
    conditions: visibilityCtx()
  });

  const valueCtx = () => ({
    ...langCtx(),
    getInputValue
  });

  return { langMode, langCtx, isOrdinaryLangForm, visibilityCtx, propsCtx, valueCtx };
}

export type FormContexts = ReturnType<typeof createFormContexts>;
