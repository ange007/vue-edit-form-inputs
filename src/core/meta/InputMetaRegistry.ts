import { InputMeta } from './types';

// Static registry for input metadata. Consumers can import this and the registered metas.
const registry = new Map<string, InputMeta>();

export function registerInputMeta(meta: InputMeta) {
  if (!meta || !meta.type) {
return;
}

  registry.set(meta.type, meta);
}

export function getMeta(type: string): InputMeta | undefined {
  return registry.get(type);
}

export function listTypes(): string[] {
  return Array.from(registry.keys());
}

// Helper to bulk register
export function registerMany(metas: InputMeta[]) {
  metas.forEach(registerInputMeta);
}
