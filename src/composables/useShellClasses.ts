/**
 * The form shell's class names. Core templates carry EFI's own `efi-*` classes (styled by
 * `src/styles/efi.scss` with the `--efi-*` tokens); `sc()` adds the Bootstrap equivalents next to
 * them when the adapter is a Bootstrap one.
 */
import { computed, inject, provide, unref, type ComputedRef, type Ref } from 'vue';

import { EFI_SHELL_ADAPTER_KEY } from './injectionKeys';
import { BOOTSTRAP_CLASS_MAP, isBootstrapAdapterName, shellClasses, type ClassValue } from '../utils/shellClasses';

export { BOOTSTRAP_CLASS_MAP, isBootstrapAdapterName, shellClasses };

export const SHELL_ADAPTER_KEY = EFI_SHELL_ADAPTER_KEY;

/** The top-level form tells the nested components which adapter it renders (a name or a ref of one). */
export function provideShellAdapter(name: Ref<string> | ComputedRef<string> | string): void {
  provide(SHELL_ADAPTER_KEY, name);
}

/** `sc('efi-label')` in a template: the shell's class list for the current adapter (native outside a form). */
export function useShellClasses(): { sc: (...values: ClassValue[]) => string[]; isBootstrap: ComputedRef<boolean> } {
  const injected = inject<Ref<string> | string | null>(SHELL_ADAPTER_KEY, null);
  const isBootstrap = computed(() => isBootstrapAdapterName(unref(injected)));

  return {
    isBootstrap,
    sc: (...values: ClassValue[]) => shellClasses(isBootstrap.value, ...values)
  };
}
