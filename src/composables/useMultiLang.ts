import { ref, computed, watch, defineAsyncComponent, type Ref } from 'vue';

/**
 * Multi-language input composable
 * Handles value translation and language switching for inputs
 *
 * Returns everything needed including the LanguageSelector component
 * so adapters can render it however they want
 */
export interface MultiLangValue {
  [lang: string]: string | number | null;
}

export interface UseMultiLangOptions {
  // Accept value, Ref, or getter — composable resolves reactively each time.
  modelValue: unknown | Ref<unknown> | (() => unknown);
  multiLang?: boolean;
  // Same — Ref/getter preserves reactivity through props destructure.
  currentLanguage?: string | Ref<string | undefined> | (() => string | undefined);
  fallbackLanguage?: string;
  availableLanguages?: string[];
  languageSelectorPosition?: 'prepend' | 'append' | 'top' | 'bottom' | 'none';
}

export function useMultiLang(options: UseMultiLangOptions): {
  currentLang: Ref<string>;
  translatedValue: Ref<unknown>;
  languageOptions: Ref<{ value: string; text: string }[]>;
  languageSelectorPosition: Ref<string>;
  isMultiLangValue: (value: unknown) => value is MultiLangValue;
  handleMultiLangInput: (value: string | number | null) => MultiLangValue | string | number | null;
  getValueForLanguage: (value: unknown, lang: string) => string;
  translateItems: <T extends { label?: unknown; text?: unknown }>(items: T[]) => T[];
  // Component reference for adapters to use
  languageSelectorComponent: any;
} {
  const {
    multiLang = false,
    fallbackLanguage = 'en',
    availableLanguages = ['en', 'uk'],
    languageSelectorPosition = 'append'
  } = options;

  // Resolve possibly-Ref/getter sources so reactivity is preserved when adapter
  // passes props.modelValue / props.currentLanguage destructured.
  const resolveValue = <T>(src: T | Ref<T> | (() => T)): T => {
    if (typeof src === 'function') {
return (src as () => T)();
}

    if (src && typeof src === 'object' && 'value' in (src as any)) {
return (src as Ref<T>).value;
}

    return src as T;
  };

  // Create reactive refs from options
  const modelValueRef = computed(() => resolveValue<unknown>(options.modelValue));
  const currentLanguageRef = computed<string>(() => {
    const v = resolveValue<string | undefined>(options.currentLanguage as any);

    return v || 'en';
  });

  const currentLang = ref<string>(currentLanguageRef.value);
  const selectorPosition = ref<string>(languageSelectorPosition);

  // Watch for changes in currentLanguage prop and update currentLang
  watch(currentLanguageRef, newLang => {
    if (newLang && newLang !== currentLang.value) {
      currentLang.value = newLang;
    }
  });

  /**
   * Check if value is a multi-lang object
   */
  const isMultiLangValue = (value: unknown): value is MultiLangValue => {
    return multiLang && typeof value === 'object' && value !== null && !Array.isArray(value);
  };

  /**
   * Get value for current language
   */
  const translatedValue = ref<unknown>('');

  const updateTranslatedValue = () => {
    const currentModelValue = modelValueRef.value;

    if (!multiLang) {
      translatedValue.value = currentModelValue as string;

      return;
    }

    if (isMultiLangValue(currentModelValue)) {
      translatedValue.value = currentModelValue[currentLang.value] ?? '';
      if (!translatedValue.value) {
        console.warn(`[useMultiLang] ⚠️ Empty value for lang "${currentLang.value}":`, currentModelValue);
      }
    } else {
      translatedValue.value = currentModelValue as string;
    }
  };

  // Watch for changes in modelValue and currentLang
  watch([modelValueRef, currentLang], () => {
    updateTranslatedValue();
  }, { deep: true });

  // Initialize translatedValue
  updateTranslatedValue();

  /**
   * Language options for selector
   */
  const languageOptions = computed(() => {
    return availableLanguages.map(lang => ({
      value: lang,
      text: lang.toUpperCase()
    }));
  });

  /**
   * Handle input for multi-lang field
   */
  const handleMultiLangInput = (value: string | number | null): MultiLangValue | string | number | null => {
    if (!multiLang) {
      return value;
    }

    const currentModelValue = modelValueRef.value;
    const multiLangValue: MultiLangValue =
      isMultiLangValue(currentModelValue) ? { ...currentModelValue } : {};

    multiLangValue[currentLang.value] = value;

    return multiLangValue;
  };

  /**
   * Get translated value for specific language
   */
  const getValueForLanguage = (value: unknown, lang: string): string => {
    if (!multiLang) {
      return String(value ?? '');
    }

    if (isMultiLangValue(value)) {
      return String(value[lang] ?? value[fallbackLanguage] ?? '');
    }

    return String(value ?? '');
  };

  /**
   * Translate multi-lang items (for selects, etc.)
   */
  const translateItems = <T extends { label?: unknown; text?: unknown }>(
    items: T[]
  ): T[] => {
    if (!multiLang) {
      return items;
    }

    return items.map(item => ({
      ...item,
      label: getValueForLanguage(item.label, currentLang.value),
      text: getValueForLanguage(item.text, currentLang.value)
    }));
  };

  // Import LanguageSelector component for adapters to use
  // SSR-safety: unwrap `.default` here ourselves. Vite/Rollup's dynamic
  // import() resolves to a spec-compliant (frozen) ES module namespace
  // object that only sets `Symbol.toStringTag`, not the legacy `__esModule`
  // flag. vue-server-renderer's own async-component resolver only checks
  // `comp.__esModule && comp.default` (never Symbol.toStringTag), so it fails
  // to unwrap the namespace object and later crashes trying to write a Vue
  // internal cache property onto the frozen object ("Cannot add property
  // _Ctor, object is not extensible"). Unwrapping in userland sidesteps that
  // vue-server-renderer limitation for both client and server builds.
  // `defineAsyncComponent` is not optional in Vue 3: a component handed over as a bare
  // function is a FUNCTIONAL component there, and the promise it returns is rendered as
  // the text "[object Promise]".
  const languageSelectorComponent = defineAsyncComponent(() => import('../components/common/LanguageSelector.vue').then(m => m.default));

  return {
    currentLang,
    translatedValue,
    languageOptions,
    languageSelectorPosition: selectorPosition,
    isMultiLangValue,
    handleMultiLangInput,
    getValueForLanguage,
    translateItems,
    languageSelectorComponent
  };
}
