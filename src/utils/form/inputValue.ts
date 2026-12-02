import { isMultiLangType } from '../../schema/contract';
import { DEFAULT_LANGUAGES } from '../defaultLanguages';

// 'ru' and 'ua' join the list because the consumer language selectors
// (a host language selector) emit those codes: a value whose keys
// are only { ru, uk } or { en, ua } is a language map, not a plain object.
const POSSIBLE_LANGS = ['en', 'uk', 'ru', 'ua', 'de', 'fr', 'es', 'it', 'pl'];

/**
 * How the form relates to languages (decided in the shell, EditFormInputs.vue):
 *   'form'    - a multilingual form (`is-multi-lang`) or a nested form that inherits it: ONE language for every
 *               field, chosen by the form selector. Fields only show a mark; they have no language of their own.
 *   'field'   - an ordinary form: a `multi_lang` field has its own language (the per-field switch). The default.
 *   'section' - below a MultiLangSection: its tabs choose the language and the data is already per language, so a
 *               `multi_lang` flag there is ignored (neither a switch nor a mark, nothing is split).
 */
export type LangMode = 'form' | 'field' | 'section';

export interface LangCtx {
  /** Legacy builder switch (`schemaParser.isMultiLang`): every translatable-type field of the form is multilingual, in the form's language. */
  isMultiLangMode?: boolean;
  langMode?: LangMode;
  currentLang: string;
  /** Per-field language choices (field key -> language). Read in mode 'field' only; in the other modes they cannot apply. */
  inputLanguages?: Record<string, string>;
  /** The form languages (codes): where a field without its own list starts and what its switch offers. */
  langList?: string[];
}

export interface GetInputDataCtx extends LangCtx {
  getInputValue: (key: string) => any;
}

/** The language codes a field offers: its own list (`availableLanguages` on the schema or in its options), else the form's, else en and uk. */
export function fieldLanguageCodes(schema: any, langList?: any[] | null): string[] {
  const options = schema && schema.options && typeof schema.options === 'object' ? schema.options : null;
  const own =
    schema && Array.isArray(schema.availableLanguages) && schema.availableLanguages.length > 0
      ? schema.availableLanguages
      : options && Array.isArray(options.availableLanguages) && options.availableLanguages.length > 0
        ? options.availableLanguages
        : null;
  const list = own || (Array.isArray(langList) && langList.length > 0 ? langList : DEFAULT_LANGUAGES);

  return list
    .map((l: any) => (l && typeof l === 'object' ? (l.value ?? l.code) : l))
    .filter(Boolean)
    .map(String);
}

/** One language for every field: the form is multilingual (the `form` mode, or the legacy builder switch). */
const isOneLanguageForm = (ctx: LangCtx): boolean => ctx.langMode === 'form' || !!ctx.isMultiLangMode;

/**
 * The language a translatable field is edited in. A multilingual form: the form's language, always (an override
 * left over from before the form became multilingual does not count). An ordinary form: the field's own choice,
 * else the schema's own default (`currentLanguage`), else the first language it offers.
 */
export function languageFor(schema: any, key: string, ctx: LangCtx): string {
  if (isOneLanguageForm(ctx)) {
    return ctx.currentLang || 'en';
  }

  return (
    (ctx.inputLanguages && ctx.inputLanguages[key]) ||
    (schema && schema.currentLanguage) ||
    fieldLanguageCodes(schema, ctx.langList)[0] ||
    'en'
  );
}

import { getInputKey } from './inputRendering';

export function getInputData(input: any, index: number, ctx: GetInputDataCtx): any {
  const key = getInputKey(input, index);
  const schema = input && input.schema ? input.schema : {};
  const isMultiLang = isTranslatableField(schema, ctx);
  let value = ctx.getInputValue(key);

  if (value === undefined && input && input.getValue) {
    const schemaDefault = input.getValue();

    if (schemaDefault !== undefined) {
      value = schemaDefault;
    }
  }

  // A multilang field's control gets the value of ITS language (languageFor), as it
  // is: a number stays a number, an array an array, a missing language is undefined. Validation does not go
  // through here: it reads the whole object from the form data.
  if (isMultiLang && value && typeof value === 'object' && !Array.isArray(value)) {
    return pickLanguageValue(value, languageFor(schema, key, ctx));
  }

  if (!isMultiLang && value && typeof value === 'object' && !Array.isArray(value)) {
    const hasLangKeys = Object.keys(value).some(k => POSSIBLE_LANGS.includes(k));

    if (hasLangKeys) {
      return value[ctx.currentLang] || value['en'] || Object.values(value)[0] || '';
    }
  }

  return value;
}

/**
 * Unwrap DOM/CustomEvent payloads.
 * Adapters emit either:
 *   - a raw value,
 *   - a native `Event` with `target.value`,
 *   - a CustomEvent-like `{ detail: ... }`.
 */
export function normalizeInputEvent(value: any): any {
  if (value && typeof value === 'object') {
    if ('target' in value && value.target && 'value' in value.target) {
      return value.target.value;
    }

    if ('detail' in value && value.detail !== undefined) {
      return value.detail;
    }
  }

  return value;
}

/**
 * Detect a full multilang object payload (`{ en: ..., uk: ... }`).
 * Used to decide whether an emitted value replaces the whole map or only
 * the currently-selected language slot.
 */
export function isMultiLangValueObject(value: any, isMultiLang: boolean): boolean {
  if (!isMultiLang || !value || typeof value !== 'object') {
    return false;
  }

  if ('target' in value || 'detail' in value) {
    return false;
  }

  return Object.keys(value).some(k => POSSIBLE_LANGS.includes(k));
}

/**
 * Does this field schema ask for per-language values? `multiLang: true` on the schema, or the same flag under
 * `options` (`multi_lang` from the backend, or `multiLang`) - AND its type is one that can be translated
 * (MULTI_LANG_TYPES in the schema contract: text content, links and contacts). On any other type the flag is ignored.
 */
export function isMultiLangSchema(schema: any): boolean {
  if (!schema || !isMultiLangType(schema.type)) {
    return false;
  }

  const options = schema.options && typeof schema.options === 'object' ? schema.options : null;

  return schema.multiLang === true || !!(options && (options.multi_lang === true || options.multiLang === true));
}

/**
 * Is this field translatable in this form? The one predicate for every layer that reads or writes a per-language
 * value (value pick, value write, props, switch, mark): the flag on an allowed type (isMultiLangSchema), or - in a
 * form the builder switched to multilingual - any field of an allowed type; and never below a MultiLangSection.
 */
export function isTranslatableField(
  schema: any,
  ctx: { isMultiLangMode?: boolean; langMode?: LangMode } = {}
): boolean {
  if (ctx.langMode === 'section' || !schema) {
    return false;
  }

  return isMultiLangSchema(schema) || (!!ctx.isMultiLangMode && isMultiLangType(schema.type));
}

/**
 * The string of one language out of a multilang value. A plain (non-object) value is shown as it is;
 * a language the object lacks is an empty string.
 */
export function readLanguageValue(value: any, lang: string): string {
  if (value === null || value === undefined) {
    return '';
  }

  if (typeof value === 'object' && !Array.isArray(value)) {
    const own = value[lang];

    return own === null || own === undefined ? '' : String(own);
  }

  return String(value);
}

/**
 * One language out of a multilang value, with its type kept: a number stays a number, an array an array, a
 * boolean a boolean; a language the object lacks is `undefined`. A value that is not a language map (a plain
 * string a field held before it became translatable, an array) is returned as it is.
 */
export function pickLanguageValue(value: any, lang: string): any {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value[lang];
  }

  return value;
}

/** Is there something in this value? '', null, undefined and an empty array or object are nothing; `0` and `false` are values (an explicit "off" is an answer). */
export function isFilledValue(value: any): boolean {
  if (value === null || value === undefined || value === '') {
    return false;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (typeof value === 'object') {
    return Object.values(value).some(isFilledValue);
  }

  return typeof value === 'string' ? value.trim() !== '' : true;
}

/** The multilang value after the user typed `text` in `lang`: a copy that keeps every other language. */
export function writeLanguageValue(current: any, lang: string, text: any): Record<string, any> {
  const base = current && typeof current === 'object' && !Array.isArray(current) ? current : {};

  return { ...base, [lang]: text };
}
