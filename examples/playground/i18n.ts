/**
 * The demo's own texts (nav, headings, intros, buttons) in English, Ukrainian, German and French. They follow the UI
 * language selector; the field labels and hints of the demo schemas stay English (they come from the schemas).
 */
import { settings } from './settings';
import { en } from './i18n/en';
import { uk } from './i18n/uk';
import { de } from './i18n/de';
import { fr } from './i18n/fr';

export type ChromeKey = keyof typeof en;

const DICTIONARIES: Record<string, Record<ChromeKey, string>> = { en, uk, de, fr };

/** The language of the demo chrome for a UI locale. */
export const chromeLocale = (locale: string): 'en' | 'uk' | 'de' | 'fr' =>
  locale === 'uk' || locale === 'de' || locale === 'fr' ? locale : 'en';

/** Translates a chrome text; `{name}` placeholders are filled from `vars`. Reactive in `settings.locale`. */
export function t(key: ChromeKey, vars: Record<string, string | number> = {}): string {
  const text = DICTIONARIES[chromeLocale(settings.locale)][key] ?? en[key];

  return text.replace(/\{(\w+)\}/g, (_m, name) => String(vars[name] ?? `{${name}}`));
}
