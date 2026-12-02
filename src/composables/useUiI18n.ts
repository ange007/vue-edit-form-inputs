/** Translation helper for inputs: the form's shared i18n instance, or a standalone English one outside a form. */

import { inject } from 'vue';
import { useFormI18n, EFI_I18N_INJECTION_KEY, type FormI18nApi } from './useFormI18n';

export { EFI_I18N_INJECTION_KEY };

export function useUiI18n(): FormI18nApi {
  const injected = inject<FormI18nApi | null>(EFI_I18N_INJECTION_KEY, null);

  if (injected) {
    return injected;
  }

  return useFormI18n({ locale: 'en', fallback: 'en' });
}
