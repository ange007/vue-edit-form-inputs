/**
 * Form-level i18n (Phase 10D).
 *
 * Provides reactive locale + message translation for validation messages and
 * form-wide copy. Built-in messages for en, uk, ru, de, fr.
 *
 * Usage:
 *   const i18n = useFormI18n({ locale: 'uk', fallback: 'en' })
 *   i18n.t('required')                          // 'This field is required'
 *   i18n.t('min', [10])                         // 'Minimum is 10'
 *   i18n.setLocale('en')
 *   i18n.addMessages('fr', { required: '...' })
 */

import { ref, computed, type Ref } from 'vue';

export type LocaleCode = 'en' | 'uk' | 'de' | 'fr' | string
export type MessageMap = Record<string, string>

export interface FormI18nOptions {
  locale?: LocaleCode
  fallback?: LocaleCode
  messages?: Partial<Record<LocaleCode, MessageMap>>
}

const BUILTIN_MESSAGES: Record<LocaleCode, MessageMap> = {
  en: {
    // Validation messages
    required: 'This field is required',
    email: 'Please enter a valid email',
    url: 'Please enter a valid URL',
    numeric: 'Must be a number',
    min: 'Minimum is {0}',
    max: 'Maximum is {0}',
    minLength: 'Minimum length is {0}',
    maxLength: 'Maximum length is {0}',
    pattern: 'Invalid format',
    alpha: 'Must contain only letters',
    alphaNum: 'Must contain only letters and numbers',
    date: 'Invalid date',
    dateAfter: 'Date must be after {0}',
    dateBefore: 'Date must be before {0}',
    confirmed: 'Must match {0}',
    required_if: 'Required when {0} is {1}',
    required_unless: 'Required unless {0} is {1}',
    same: 'Must match {0}',
    different: 'Must not match {0}',
    before: 'Must be before {0}',
    after: 'Must be after {0}',

    // UI: gradient
    'gradient.type': 'Type',
    'gradient.angle': 'Angle',
    'gradient.removeStop': 'Remove stop',
    'gradient.addStop': '+ Add stop',
    'gradient.linear': 'Linear',
    'gradient.radial': 'Radial',

    // UI: color-palette
    'colorPalette.theme': 'Theme',
    'colorPalette.custom': 'Custom',
    'colorPalette.clear': 'Clear',

    // UI: image
    'image.url': 'URL',
    'image.upload': 'Upload',
    'image.uploading': 'Uploading...',
    'image.removeImage': 'Remove Image',
    'image.enterUrl': 'Enter image URL...',
    'image.preview': 'Image preview',
    'image.previewUnavailable': 'Preview unavailable',

    // UI: tags
    'tags.addTag': 'Add tag...',
    'tags.addTags': 'Add tags...',
    'tags.add': 'Add',
    'tags.remove': 'Remove tag',

    // UI: select-search / combobox
    'selectSearch.noOptions': 'No options',
    'selectSearch.clear': 'Clear',
    'selectSearch.removeChip': 'Remove {0}',

    // UI: rich-text / code fallback
    'richText.fallbackInfo': 'Info:',
    'richText.fallbackText': 'This is a basic textarea fallback for rich-text input.',
    'richText.placeholder': 'Enter text...',
    'code.fallbackInfo': 'Info:',
    'code.fallbackText': 'This is a basic textarea fallback for code input.',

    // UI: EFI core
    'efi.loading': 'Loading form components...',
    'efi.overriddenOn': 'Overridden on:',
    'efi.inherit': '↺ Inherit',
    'efi.required': 'Required field',
    'efi.multiLangField': 'This field is translated — the badge shows the language being edited',

    // UI: structure (CompactList, List, Tabs)
    'structure.dragReorder': 'Drag to reorder',
    'structure.removeItem': 'Remove item',
    'structure.duplicate': 'Duplicate',
    'structure.selectItem': 'Select item {0}',
    'structure.duplicateItem': 'Duplicate item {0}',
    'structure.tab': 'Tab {0}'
  },
  uk: {
    required: 'Обов\'язкове поле',
    email: 'Введіть коректну email-адресу',
    url: 'Введіть коректний URL',
    numeric: 'Має бути числом',
    min: 'Мінімум {0}',
    max: 'Максимум {0}',
    minLength: 'Мінімальна довжина {0}',
    maxLength: 'Максимальна довжина {0}',
    pattern: 'Невірний формат',
    alpha: 'Лише літери',
    alphaNum: 'Лише літери та цифри',
    date: 'Невірна дата',
    dateAfter: 'Дата має бути після {0}',
    dateBefore: 'Дата має бути до {0}',
    confirmed: 'Має співпадати з {0}',
    required_if: 'Обов\'язкове коли {0} = {1}',
    required_unless: 'Обов\'язкове крім коли {0} = {1}',
    same: 'Має співпадати з {0}',
    different: 'Не має співпадати з {0}',
    before: 'Має бути до {0}',
    after: 'Має бути після {0}',

    // UI: gradient
    'gradient.type': 'Тип',
    'gradient.angle': 'Кут',
    'gradient.removeStop': 'Видалити точку',
    'gradient.addStop': '+ Додати точку',
    'gradient.linear': 'Лінійний',
    'gradient.radial': 'Радіальний',

    // UI: color-palette
    'colorPalette.theme': 'Тема',
    'colorPalette.custom': 'Власний',
    'colorPalette.clear': 'Очистити',

    // UI: image
    'image.url': 'URL',
    'image.upload': 'Завантажити',
    'image.uploading': 'Завантаження...',
    'image.removeImage': 'Видалити зображення',
    'image.enterUrl': 'Введіть URL зображення...',
    'image.preview': 'Перегляд зображення',
    'image.previewUnavailable': 'Перегляд недоступний',

    // UI: tags
    'tags.addTag': 'Додати тег...',
    'tags.addTags': 'Додати теги...',
    'tags.add': 'Додати',
    'tags.remove': 'Видалити тег',

    // UI: select-search / combobox
    'selectSearch.noOptions': 'Немає варіантів',
    'selectSearch.clear': 'Очистити',
    'selectSearch.removeChip': 'Видалити {0}',

    // UI: rich-text / code fallback
    'richText.fallbackInfo': 'Інфо:',
    'richText.fallbackText': 'Це базовий textarea-fallback для rich-text вводу.',
    'richText.placeholder': 'Введіть текст...',
    'code.fallbackInfo': 'Інфо:',
    'code.fallbackText': 'Це базовий textarea-fallback для code-вводу.',

    // UI: EFI core
    'efi.loading': 'Завантаження компонентів форми...',
    'efi.overriddenOn': 'Перевизначено на:',
    'efi.inherit': '↺ Успадкувати',
    'efi.required': 'Обов\'язкове поле',
    'efi.multiLangField': 'Поле перекладається — на мітці мова, яку зараз редагуєте',

    // UI: structure (CompactList, List, Tabs)
    'structure.dragReorder': 'Перетягніть для зміни порядку',
    'structure.removeItem': 'Видалити елемент',
    'structure.duplicate': 'Дублювати',
    'structure.selectItem': 'Вибрати елемент {0}',
    'structure.duplicateItem': 'Дублювати елемент {0}',
    'structure.tab': 'Вкладка {0}'
  },
  de: {
    required: 'Pflichtfeld',
    email: 'Bitte gültige E-Mail eingeben',
    url: 'Bitte gültige URL eingeben',
    numeric: 'Muss eine Zahl sein',
    min: 'Minimum {0}',
    max: 'Maximum {0}',
    minLength: 'Mindestlänge {0}',
    maxLength: 'Maximallänge {0}',
    pattern: 'Ungültiges Format',
    alpha: 'Nur Buchstaben',
    alphaNum: 'Nur Buchstaben und Zahlen',
    date: 'Ungültiges Datum',
    dateAfter: 'Datum muss nach {0} sein',
    dateBefore: 'Datum muss vor {0} sein',
    confirmed: 'Muss mit {0} übereinstimmen',
    required_if: 'Erforderlich wenn {0} = {1}',
    required_unless: 'Erforderlich außer wenn {0} = {1}',
    same: 'Muss mit {0} übereinstimmen',
    different: 'Darf nicht mit {0} übereinstimmen',
    before: 'Muss vor {0} sein',
    after: 'Muss nach {0} sein'
  },
  fr: {
    required: 'Champ requis',
    email: 'Veuillez saisir un email valide',
    url: 'Veuillez saisir une URL valide',
    numeric: 'Doit être un nombre',
    min: 'Minimum {0}',
    max: 'Maximum {0}',
    minLength: 'Longueur minimum {0}',
    maxLength: 'Longueur maximum {0}',
    pattern: 'Format invalide',
    alpha: 'Lettres uniquement',
    alphaNum: 'Lettres et chiffres uniquement',
    date: 'Date invalide',
    dateAfter: 'La date doit être après {0}',
    dateBefore: 'La date doit être avant {0}',
    confirmed: 'Doit correspondre à {0}',
    required_if: 'Requis quand {0} = {1}',
    required_unless: 'Requis sauf quand {0} = {1}',
    same: 'Doit correspondre à {0}',
    different: 'Ne doit pas correspondre à {0}',
    before: 'Doit être avant {0}',
    after: 'Doit être après {0}'
  }
};

export interface FormI18nApi {
  locale: Ref<LocaleCode>
  t: (key: string, params?: any[]) => string
  setLocale: (locale: LocaleCode) => void
  addMessages: (locale: LocaleCode, messages: MessageMap) => void
  hasMessage: (key: string, locale?: LocaleCode) => boolean
}

function interpolate(template: string, params?: any[]): string {
  if (!params || params.length === 0) {
return template;
}

  return template.replace(/\{(\d+)\}/g, (_, idx) => {
    const v = params[Number(idx)];

    return v === undefined || v === null ? '' : String(v);
  });
}

export function useFormI18n(options: FormI18nOptions = {}): FormI18nApi {
  const fallback: LocaleCode = options.fallback || 'en';
  const locale = ref<LocaleCode>(options.locale || fallback);

  // Clone built-ins so consumer-added messages don't pollute global state
  const messages: Record<LocaleCode, MessageMap> = {};

  for (const [code, msgs] of Object.entries(BUILTIN_MESSAGES)) {
    messages[code] = { ...msgs };
  }

  // Apply user overrides
  if (options.messages) {
    for (const [code, msgs] of Object.entries(options.messages)) {
      if (!msgs) {
continue;
}

      messages[code] = { ...(messages[code] || {}), ...msgs };
    }
  }

  const t = (key: string, params?: any[]): string => {
    const current = messages[locale.value];

    if (current && key in current) {
return interpolate(current[key], params);
}

    const fb = messages[fallback];

    if (fb && key in fb) {
return interpolate(fb[key], params);
}

    return key;
  };

  const setLocale = (newLocale: LocaleCode) => {
    locale.value = newLocale;
  };

  const addMessages = (loc: LocaleCode, msgs: MessageMap) => {
    messages[loc] = { ...(messages[loc] || {}), ...msgs };
  };

  const hasMessage = (key: string, loc?: LocaleCode): boolean => {
    const target = loc || locale.value;

    return !!(messages[target] && key in messages[target]);
  };

  return { locale, t, setLocale, addMessages, hasMessage };
}

/** Built-in message map for direct use without composable (e.g., ValidationEngine integration). */
export const BUILTIN_VALIDATION_MESSAGES = BUILTIN_MESSAGES;
