import type { Ref } from 'vue';
import {
  fieldLanguageCodes,
  isFilledValue,
  isTranslatableField,
  languageFor,
  pickLanguageValue,
  type LangCtx
} from '../../utils/form/inputValue';

export interface LanguageApiDeps {
  currentLang: Ref<string>;
  inputLanguages: Ref<Record<string, string>>;
  langCtx: () => LangCtx;
  getInputValue: (key: string) => any;
  /** Can a field choose its own language? Not in a multilingual form: there the form selector (or a section's tabs) is the only choice. */
  canChooseFieldLanguage?: () => boolean;
}

const keyOf = (input: any): string => (input && input.getKey ? input.getKey() : '');
const schemaOf = (input: any): any => (input && input.schema ? input.schema : {});

/** Owns the language switch (form-wide and per field) and the questions the shell asks about a field's languages. */
export function createLanguageApi(deps: LanguageApiDeps) {
  const { currentLang, inputLanguages, langCtx, getInputValue, canChooseFieldLanguage = () => true } = deps;

  return {
    onLanguageChange(lang: string) {
      currentLang.value = lang;
    },
    onInputLanguageChange(lang: string, input: any) {
      const key = keyOf(input);

      if (!key || !canChooseFieldLanguage()) {
        return;
      }

      // Spread-replace (a new object), so dependents re-bind.
      inputLanguages.value = { ...inputLanguages.value, [key]: lang };
    },

    /**
     * Is this input translatable here? A `multi_lang` flag (`options.multi_lang` from the backend arrives as
     * `multiLang` after the snake-to-camel pass in `internal/inputProps`) on a type that can hold a per-language
     * value (MULTI_LANG_TYPES), and not below a MultiLangSection. What it draws (a mark or a switch) is the shell's mode.
     */
    isMultiLangInput: (input: any): boolean => isTranslatableField(schemaOf(input), langCtx()),

    /** The language this field is edited in (languageFor): the form's in a multilingual form, else its own choice or its first language. */
    languageOf: (input: any): string => languageFor(schemaOf(input), keyOf(input), langCtx()),

    /** The languages (codes) a multilang field offers: its own list, else the form's, else en and uk. */
    fieldLanguages: (input: any): string[] => fieldLanguageCodes(schemaOf(input), langCtx().langList),

    /** Does the field hold something in this language? (The state the language switch shows: a filled dot or an empty ring.) */
    isLanguageFilled: (input: any, lang: string): boolean => {
      const key = keyOf(input);

      return !!key && isFilledValue(pickLanguageValue(getInputValue(key), lang));
    }
  };
}
