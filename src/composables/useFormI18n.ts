/**
 * Form-level i18n.
 *
 * Provides reactive locale + message translation for validation messages and
 * form-wide copy and the chrome of the inputs and structures (lists, tabs, switch sections).
 * Built-in messages for en, uk, de, fr; one message system for the whole form.
 *
 * Usage:
 *   const i18n = useFormI18n({ locale: 'uk', fallback: 'en' })
 *   i18n.t('required')                          // 'This field is required'
 *   i18n.t('min', [10])                         // 'Minimum is 10'
 *   i18n.t('list.addItem', undefined, 'de')     // one lookup in another language
 *   i18n.setLocale('en')
 *   i18n.addMessages('fr', { required: '...' })
 */

import { ref, computed, type Ref } from 'vue';
import { EFI_I18N_INJECTION_KEY } from './injectionKeys';
import { BUILTIN_MESSAGES } from '../i18n/messages';

/** The provide/inject key the top-level EditFormInputs shares its i18n instance under (re-exported by useUiI18n). */
export { EFI_I18N_INJECTION_KEY };

export type LocaleCode = 'en' | 'uk' | 'de' | 'fr' | string;
export type MessageMap = Record<string, string>;

export interface FormI18nOptions {
  locale?: LocaleCode;
  fallback?: LocaleCode;
  messages?: Partial<Record<LocaleCode, MessageMap>>;
}

export interface FormI18nApi {
  locale: Ref<LocaleCode>;
  /** `locale` translates into that language instead of the current one (falls back to the fallback language). */
  t: (key: string, params?: any[], locale?: LocaleCode) => string;
  setLocale: (locale: LocaleCode) => void;
  addMessages: (locale: LocaleCode, messages: MessageMap) => void;
  hasMessage: (key: string, locale?: LocaleCode) => boolean;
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

  if (options.messages) {
    for (const [code, msgs] of Object.entries(options.messages)) {
      if (!msgs) {
        continue;
      }

      messages[code] = { ...(messages[code] || {}), ...msgs };
    }
  }

  // exact code ('uk-UA'), then its base language ('uk'); undefined when neither has the key
  const lookup = (key: string, code: LocaleCode): string | undefined => {
    const base = code.split('-')[0];

    for (const candidate of base === code ? [code] : [code, base]) {
      const map = messages[candidate];

      if (map && key in map) {
        return map[key];
      }
    }

    return undefined;
  };

  const t = (key: string, params?: any[], forLocale?: LocaleCode): string => {
    const found = lookup(key, forLocale || locale.value) ?? lookup(key, fallback);

    return found === undefined ? key : interpolate(found, params);
  };

  const setLocale = (newLocale: LocaleCode) => {
    locale.value = newLocale;
  };

  const addMessages = (loc: LocaleCode, msgs: MessageMap) => {
    messages[loc] = { ...(messages[loc] || {}), ...msgs };
  };

  const hasMessage = (key: string, loc?: LocaleCode): boolean => {
    return lookup(key, loc || locale.value) !== undefined;
  };

  return { locale, t, setLocale, addMessages, hasMessage };
}

/** Built-in message map for direct use without composable (e.g., ValidationEngine integration). */
export const BUILTIN_VALIDATION_MESSAGES = BUILTIN_MESSAGES;
