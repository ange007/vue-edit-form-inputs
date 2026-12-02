import { ref, computed, watch, defineAsyncComponent, type Ref } from 'vue';
import { DEFAULT_LANGUAGES } from '../utils/defaultLanguages';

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
  languageSelectorComponent: any;
} {
  const {
    multiLang = false,
    fallbackLanguage = 'en',
    availableLanguages = [...DEFAULT_LANGUAGES],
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

  const modelValueRef = computed(() => resolveValue<unknown>(options.modelValue));
  const currentLanguageRef = computed<string>(() => {
    const v = resolveValue<string | undefined>(options.currentLanguage as any);

    return v || 'en';
  });

  const currentLang = ref<string>(currentLanguageRef.value);
  const selectorPosition = ref<string>(languageSelectorPosition);

  watch(currentLanguageRef, newLang => {
    if (newLang && newLang !== currentLang.value) {
      currentLang.value = newLang;
    }
  });

  const isMultiLangValue = (value: unknown): value is MultiLangValue => {
    return multiLang && typeof value === 'object' && value !== null && !Array.isArray(value);
  };

  const translatedValue = ref<unknown>('');

  const updateTranslatedValue = () => {
    const currentModelValue = modelValueRef.value;

    if (!multiLang) {
      translatedValue.value = currentModelValue as string;

      return;
    }

    if (isMultiLangValue(currentModelValue)) {
      translatedValue.value = currentModelValue[currentLang.value] ?? '';
    } else {
      translatedValue.value = currentModelValue as string;
    }
  };

  watch(
    [modelValueRef, currentLang],
    () => {
      updateTranslatedValue();
    },
    { deep: true }
  );

  updateTranslatedValue();

  const languageOptions = computed(() => {
    return availableLanguages.map(lang => ({
      value: lang,
      text: lang.toUpperCase()
    }));
  });

  const handleMultiLangInput = (value: string | number | null): MultiLangValue | string | number | null => {
    if (!multiLang) {
      return value;
    }

    const currentModelValue = modelValueRef.value;
    const multiLangValue: MultiLangValue = isMultiLangValue(currentModelValue) ? { ...currentModelValue } : {};

    multiLangValue[currentLang.value] = value;

    return multiLangValue;
  };

  const getValueForLanguage = (value: unknown, lang: string): string => {
    if (!multiLang) {
      return String(value ?? '');
    }

    if (isMultiLangValue(value)) {
      return String(value[lang] ?? value[fallbackLanguage] ?? '');
    }

    return String(value ?? '');
  };

  const translateItems = <T extends { label?: unknown; text?: unknown }>(items: T[]): T[] => {
    if (!multiLang) {
      return items;
    }

    return items.map(item => ({
      ...item,
      label: getValueForLanguage(item.label, currentLang.value),
      text: getValueForLanguage(item.text, currentLang.value)
    }));
  };

  // defineAsyncComponent is required: a bare function is a functional component in Vue 3 and its promise would render as "[object Promise]".
  const languageSelectorComponent = defineAsyncComponent(() =>
    import('../components/common/LanguageSelector.vue').then(m => m.default)
  );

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
