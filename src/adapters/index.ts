import type { UIAdapter } from './base/UIAdapter';
import { NativeAdapter } from './base/native';
import { BootstrapVue3ShimAdapter } from './vue3/bootstrap-vue3-shim';
import { bootstrapVue3 } from './vue3/bootstrap-vue3';
import { vuetify3 } from './vue3/vuetify3';
import { tailwind3 } from './vue3';
// Vue2 adapters import
import { bootstrapVue2, vuetify2, tailwind2 } from './vue2';

type AdapterEntry = UIAdapter | (() => UIAdapter)

const registry: Record<string, AdapterEntry> = {
  native: NativeAdapter,
  // Bootstrap Vue 3
  'bootstrap-vue3-shim': BootstrapVue3ShimAdapter,
  'bootstrap-vue3': bootstrapVue3,
  bootstrapVue3,
  'bootstrap-vue-next': bootstrapVue3,
  // Bootstrap Vue 2
  bootstrapVue2,
  'bootstrap-vue2': bootstrapVue2,
  'bootstrap-vue': bootstrapVue2,  // default alias used by installVue2
  // Vuetify
  vuetify2,
  vuetify3,
  // Tailwind
  tailwind2,
  tailwind3
};

export function createAdapter(name?: string): UIAdapter {
  const entry = (name && registry[name]) || registry.native;

  if (typeof entry === 'function') {
return entry();
}

  return entry;
}

export type { UIAdapter } from './base/UIAdapter';
