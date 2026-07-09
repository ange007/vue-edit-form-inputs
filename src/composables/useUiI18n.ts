/**
 * useUiI18n — UI translation helper for input/structure components.
 *
 * Injects the shared `efi-i18n` instance provided by EditFormInputs (top-level).
 * Falls back to a standalone instance with English defaults if used outside an EFI
 * context (e.g. direct component testing, isolated plugin usage).
 *
 * Usage:
 *   setup() {
 *     const i18n = useUiI18n();
 *     return { i18n };
 *   }
 *   // template: {{ i18n.t('gradient.removeStop') }}
 *
 * Plugins:
 *   Plugin components can import this composable from 'vue-edit-form-inputs' and
 *   use namespaced keys (e.g. 'codeEditor.javascript'). Plugin defaults ship via
 *   InputPlugin.messages and register automatically through pluginRegistry.
 */

import { inject } from 'vue-demi';
import { useFormI18n, type FormI18nApi } from './useFormI18n';

export const EFI_I18N_INJECTION_KEY = 'efi-i18n';

export function useUiI18n(): FormI18nApi {
  const injected = inject<FormI18nApi | null>(EFI_I18N_INJECTION_KEY, null);

  if (injected) {
    return injected;
  }

  // Standalone fallback — no parent EFI provides i18n.
  return useFormI18n({ locale: 'en', fallback: 'en' });
}
