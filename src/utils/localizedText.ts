/**
 * Per-language texts: a label, placeholder, help text or option text may be a plain string or a
 * language map ({ en: 'Title', uk: 'Назва' }).
 *
 * Resolution order for a map: the UI locale (the form's `locale`), then the current content
 * language, then 'en', then the first non-empty value of the map. Never an object.
 */

export type LocalizedText = string | Record<string, unknown> | null | undefined;

function isLanguageMap(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** Resolve a text that may be a language map to one string. Non-text values pass through unchanged. */
export function resolveLocalizedText<T>(value: T, locale?: string, contentLanguage?: string): T | string {
  if (!isLanguageMap(value)) {
    return value;
  }

  const map = value as Record<string, unknown>;
  const order = [locale, contentLanguage, 'en'];

  for (const lang of order) {
    if (lang && typeof map[lang] === 'string' && map[lang] !== '') {
      return map[lang] as string;
    }
  }

  for (const entry of Object.values(map)) {
    if (typeof entry === 'string' && entry !== '') {
      return entry;
    }
  }

  return '';
}

const OPTION_TEXT_KEYS = ['label', 'text', 'title'];

/** Resolve the language-map texts (label/text/title) of option items; other items stay as they are. */
export function resolveLocalizedOptions<T>(options: T, locale?: string, contentLanguage?: string): T {
  if (!Array.isArray(options)) {
    return options;
  }

  let changed = false;
  const resolved = options.map(item => {
    if (!item || typeof item !== 'object') {
      return item;
    }

    let copy: any = null;

    for (const key of OPTION_TEXT_KEYS) {
      if (isLanguageMap((item as any)[key])) {
        copy = copy || { ...item };
        copy[key] = resolveLocalizedText((item as any)[key], locale, contentLanguage);
      }
    }

    if (copy) {
      changed = true;
    }

    return copy || item;
  });

  return (changed ? resolved : options) as unknown as T;
}
