import { isDev } from './env';

const warned = new Set<string>();

/** A developer-facing message: dev builds only, once per key, never in the UI. */
export function warnOnceInDev(key: string, message: string): void {
  if (!isDev() || warned.has(key)) {
    return;
  }

  warned.add(key);
  console.warn(`[vue-edit-form-inputs] ${message}`);
}

/** Test hook: forget which dev warnings were already printed. */
export function resetDevWarnings(): void {
  warned.clear();
}
