/**
 * Shared adapter-name -> adapter-file resolution for the `structure/*` components
 * (List, MultiLangSection, Section, Tabs) — each renders one of the SAME six
 * `./adapters/<name>.vue` files (bootstrap-vue-2, bootstrap-vue-next, native,
 * tailwind, vuetify-2, vuetify-3) and previously duplicated an identical,
 * independently-drifting alias map + a dead try/catch (a synchronous
 * try/catch cannot catch a dynamic import()'s rejection — the promise only
 * rejects later, outside that call stack) that never actually caught anything.
 *
 * `ADAPTER_ALIASES` covers two independent naming conventions that reach these
 * components: this library's own ('bootstrap', 'bootstrapVue2', 'vuetify2', ...)
 * and vue-block-builder's ('bootstrap-vue2', 'bootstrap-vue3', 'tailwind-vue2',
 * 'tailwind-vue3') — its EFI_ADAPTER_MAP forwards those exact strings. Missing
 * either set silently renders the structural component empty (unknown dynamic
 * import, no working fallback).
 */
import { defineAsyncComponent } from 'vue';

const ADAPTER_ALIASES: Record<string, string> = {
  bootstrap: 'bootstrap-vue-2',
  bootstrapVue2: 'bootstrap-vue-2',
  'bootstrap-vue': 'bootstrap-vue-2',
  'bootstrap-vue2': 'bootstrap-vue-2',
  bootstrapVue3: 'bootstrap-vue-next',
  'bootstrap-vue-3': 'bootstrap-vue-next',
  'bootstrap-vue3': 'bootstrap-vue-next',
  'bootstrap-vue-next': 'bootstrap-vue-next',
  // The per-input adapters' name for the same framework (see getAdapterName()).
  bootstrap3: 'bootstrap-vue-next',
  'tailwind-vue2': 'tailwind',
  'tailwind-vue3': 'tailwind',
  vuetify: 'vuetify-2',
  vuetify2: 'vuetify-2',
  vuetify3: 'vuetify-3'
};

/**
 * Resolves a raw adapter name (either naming convention, or already a real
 * file name) to one of the six real `./adapters/<name>.vue` file names.
 * Never throws; unrecognized input falls back to 'native'.
 */
export function resolveStructureAdapterFileName(adapterName: unknown): string {
  if (typeof adapterName !== 'string' || !adapterName) {
return 'native';
}

  return ADAPTER_ALIASES[adapterName] ?? adapterName;
}

/**
 * Returns the `structure/*` component adapter as an ASYNC component, with a
 * real (working) fallback to 'native' when the import fails — via `.catch()` on
 * the import promise itself, not via a try/catch around it.
 *
 * Exactly an async component, not a bare loader: a component passed into
 * `<component :is>` as a plain function is a FUNCTIONAL component in Vue 3,
 * and Vue renders whatever it returns — here a promise — as the text
 * "[object Promise]". Every structural form that contains a section (the task
 * form, for example) showed exactly that instead of its fields.
 *
 * @param importer (fileName) => import(`./adapters/${fileName}.vue`) — every
 *   caller passes its own template-literal import, so that the static analysis
 *   of Vite and friends still sees all six files in the component folder.
 */
export function loadStructureAdapter(
  adapterName: unknown,
  importer: (fileName: string) => Promise<unknown>,
  onFallback?: (fileName: string, error: unknown) => void
): any {
  const fileName = resolveStructureAdapterFileName(adapterName);

  return defineAsyncComponent(() => importer(fileName)
    .then((module: any) => module?.default ?? module)
    .catch(error => {
      onFallback?.(fileName, error);

      return importer('native').then((module: any) => module?.default ?? module);
    }));
}
