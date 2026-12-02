import type { UIAdapter } from './base/UIAdapter';
import { NativeAdapter } from './base/native';
import { BootstrapVue3ShimAdapter } from './vue3/bootstrap-vue3-shim';
import { bootstrapVue3 } from './vue3/bootstrap-vue3';
import { vuetify3 } from './vue3/vuetify3';
import { tailwind3 } from './vue3';

type AdapterEntry = UIAdapter | (() => UIAdapter);

const registry: Record<string, AdapterEntry> = {
  native: NativeAdapter,
  'bootstrap-vue3-shim': BootstrapVue3ShimAdapter,
  'bootstrap-vue3': bootstrapVue3,
  bootstrapVue3,
  'bootstrap-vue-next': bootstrapVue3,
  // The install option's name for bootstrap-vue-next
  'bootstrap-vue': bootstrapVue3,
  vuetify: vuetify3,
  vuetify3,
  tailwind: tailwind3,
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
