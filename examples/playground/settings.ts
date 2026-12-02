/**
 * The global settings of the demo (header bar), one reactive store persisted in localStorage.
 * Theme (dark, rtl) lives in theme.ts next to the tokens; it is saved here with the rest.
 */
import { reactive, watch } from 'vue';
import { theme } from './theme';

export type AdapterId = 'native' | 'bootstrap' | 'vuetify' | 'tailwind';

export const ADAPTER_IDS: AdapterId[] = ['native', 'bootstrap', 'vuetify', 'tailwind'];
export const LOCALES = ['en', 'uk', 'de', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];

const STORAGE_KEY = 'efi-demo-settings';

export const settings = reactive<{ adapter: AdapterId; locale: Locale; disabled: boolean; readonly: boolean }>({
  adapter: 'native',
  locale: 'en',
  disabled: false,
  readonly: false
});

function load(): void {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');

    if (ADAPTER_IDS.includes(saved.adapter)) {
      settings.adapter = saved.adapter;
    }

    if (LOCALES.includes(saved.locale)) {
      settings.locale = saved.locale;
    }

    settings.disabled = saved.disabled === true;
    settings.readonly = saved.readonly === true;
    theme.dark = saved.dark === true;
    theme.rtl = saved.rtl === true;
  } catch {
    // Storage is unavailable or holds junk: the defaults stay.
  }
}

/** Reads the saved settings and keeps saving changes; call once at start-up. */
export function initSettings(): void {
  load();
  watch(
    () => ({ ...settings, dark: theme.dark, rtl: theme.rtl }),
    value => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      } catch {
        // Private mode / quota: the settings simply do not persist.
      }
    }
  );
}
