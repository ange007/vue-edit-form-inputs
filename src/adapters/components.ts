/**
 * The registry of the per-field adapter COMPONENTS (`inputs/<type>/adapters/<framework>.vue`,
 * `structure/<Name>/adapters/<framework>.vue`).
 *
 * A bundler follows a lazy `import()` too, so a package root that imported adapter components would
 * bundle the Vuetify ones for a bootstrap-vue-next host, which then fails to build without Vuetify.
 * A host asks for the framework it uses, once:
 *
 * ```ts
 * import 'vue-edit-form-inputs/adapters/bootstrap-vue3';   // or vuetify3, tailwind
 * ```
 *
 * Each `adapters/<name>` entry registers its pack here (`registerAdapterPack`). A field whose adapter
 * is not registered renders its native markup, and the console says which entry to import.
 */
import { ref } from 'vue';
import { isDev } from '../utils/env';

/** The adapter keys the fields know: the per-input naming of `getAdapterName()`. */
export type AdapterKey = 'native' | 'bootstrap3' | 'vuetify3' | 'tailwind';

/**
 * One framework's field components, by part: an input folder name (`text`, `select`,
 * `checkbox-group`, ...) or `structure/<Name>` (`structure/Section`, `structure/Tabs`, ...).
 */
export interface AdapterPack {
  key: AdapterKey;
  components: Record<string, unknown>;
}

/** The package entry that registers each key - what the console names when one is missing. */
export const ADAPTER_ENTRIES: Record<Exclude<AdapterKey, 'native'>, string> = {
  bootstrap3: 'vue-edit-form-inputs/adapters/bootstrap-vue3',
  vuetify3: 'vue-edit-form-inputs/adapters/vuetify3',
  tailwind: 'vue-edit-form-inputs/adapters/tailwind'
};

/**
 * Any adapter name that reaches a field - this library's own (`bootstrap3`, `vuetify3`), the install
 * option's (`bootstrap-vue`, `vuetify`), vue-block-builder's (`bootstrap-vue3`, `tailwind-vue3`) - to
 * its key. The package is Vue 3 only, so a bootstrap name is bootstrap-vue-next and a vuetify name
 * is Vuetify 3. Anything else, and an empty name, is `native`.
 */
export function toAdapterKey(name: unknown): AdapterKey {
  if (typeof name !== 'string' || !name) {
    return 'native';
  }

  if (name.includes('bootstrap')) {
    return 'bootstrap3';
  }

  if (name.includes('vuetify')) {
    return 'vuetify3';
  }

  if (name.includes('tailwind')) {
    return 'tailwind';
  }

  return 'native';
}

const packs = new Map<AdapterKey, Record<string, unknown>>();

// Bumped on every registration, and read by every lookup: a field rendered before its pack was
// registered (an entry imported after mount) re-resolves its component. A Map is not reactive in
// Vue 3, a ref is.
const revision = ref(0);

const warned = new Set<AdapterKey>();
const warnedParts = new Set<string>();

/** Registers (or extends) one framework's field components. Returns the pack. */
export function registerAdapterPack<T extends AdapterPack>(pack: T): T {
  packs.set(pack.key, { ...(packs.get(pack.key) || {}), ...pack.components });
  revision.value++;

  return pack;
}

/** Whether a framework's pack is registered. */
export function hasAdapterPack(name: unknown): boolean {
  void revision.value;

  return packs.has(toAdapterKey(name));
}

/**
 * The component a field renders for an adapter name: the registered pack's part, or `fallback`
 * (the field's native component, or null for its inline native markup) when the name is native or
 * its pack was not imported.
 */
export function resolveAdapterComponent<T = unknown>(part: string, name: unknown, fallback: T | null = null): unknown {
  void revision.value;

  const key = toAdapterKey(name);

  if (key === 'native') {
    return fallback;
  }

  const component = packs.get(key)?.[part];

  if (component) {
    return component;
  }

  if (!packs.has(key) && !warned.has(key)) {
    warned.add(key);
    console.warn(
      `[vue-edit-form-inputs] The "${String(name)}" UI adapter is not loaded, so the fields render native markup. ` +
        `Import '${ADAPTER_ENTRIES[key]}' once in the application.`
    );
  }

  if (packs.has(key) && isDev() && !warnedParts.has(`${key}:${part}`)) {
    warnedParts.add(`${key}:${part}`);
    console.warn(
      `[vue-edit-form-inputs] The "${String(name)}" UI adapter has no "${part}" component, so that field renders native markup.`
    );
  }

  return fallback;
}
