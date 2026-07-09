/**
 * Plugin Registry System for Custom Input Components
 * Allows registering custom components not included in the base set
 */

import type { Component } from 'vue';
import type { LocaleCode, MessageMap } from '../composables/useFormI18n';

export type PluginKind = 'input' | 'structure' | 'utility';

export interface InputPlugin {
  name: string;
  type: string;
  component: Component;
  description?: string;
  kind?: PluginKind;
  version?: string;
  dependencies?: string[];
  tags?: string[];

  /**
   * Optional translation defaults shipped with the plugin.
   * Keys SHOULD use the plugin's namespace as prefix (e.g. 'codeEditor.javascript').
   * Registered automatically into the EFI i18n instance on plugin register.
   * Consumer can override individual keys via EditFormInputs `messages` prop.
   */
  messages?: Partial<Record<LocaleCode, MessageMap>>;
}

export interface PluginRegistry {
  register(plugin: InputPlugin): void;
  unregister(type: string): void;
  get(type: string): Component | null;
  getPlugin(type: string): InputPlugin | null;
  getAll(): Map<string, InputPlugin>;
  /** Merged plugin-provided messages map across all registered plugins (parent + own). */
  collectMessages(): Partial<Record<LocaleCode, MessageMap>>;
  has(type: string): boolean;
  clear(): void;
}

class PluginRegistryImpl implements PluginRegistry {
  private plugins: Map<string, InputPlugin> = new Map();
  public version = 0; // Bump to hint consumers to refresh cached lookups
  private parent: PluginRegistry | null;

  constructor(parent: PluginRegistry | null = null) {
    this.parent = parent;
  }

  register(plugin: InputPlugin): void {
    if (this.plugins.has(plugin.type)) {
      console.warn(`Plugin with type "${plugin.type}" is already registered and will be overwritten`);
    }

    this.plugins.set(plugin.type, plugin);
    this.version++;
    console.log(`Plugin registered: ${plugin.name} (${plugin.type})`);
  }

  unregister(type: string): void {
    if (this.plugins.has(type)) {
      this.plugins.delete(type);
      this.version++;
      console.log(`Plugin unregistered: ${type}`);
    }
  }

  get(type: string): Component | null {
    const plugin = this.plugins.get(type);

    if (plugin) {
return plugin.component;
}

    return this.parent ? this.parent.get(type) : null;
  }

  getPlugin(type: string): InputPlugin | null {
    const own = this.plugins.get(type);

    if (own) {
return own;
}

    return this.parent ? this.parent.getPlugin(type) : null;
  }

  getAll(): Map<string, InputPlugin> {
    // Merge: parent first, own entries override.
    const merged = this.parent ? new Map(this.parent.getAll()) : new Map<string, InputPlugin>();

    this.plugins.forEach((plugin, type) => merged.set(type, plugin));

    return merged;
  }

  has(type: string): boolean {
    if (this.plugins.has(type)) {
return true;
}

    return this.parent ? this.parent.has(type) : false;
  }

  collectMessages(): Partial<Record<LocaleCode, MessageMap>> {
    const merged: Record<LocaleCode, MessageMap> = this.parent
      ? Object.assign({}, this.parent.collectMessages())
      : {};

    this.plugins.forEach(plugin => {
      if (!plugin.messages) {
        return;
      }

      for (const [locale, msgs] of Object.entries(plugin.messages)) {
        if (!msgs) {
          continue;
        }

        merged[locale] = Object.assign({}, merged[locale] || {}, msgs);
      }
    });

    return merged;
  }

  clear(): void {
    this.plugins.clear();
    this.version++;
  }
}

/**
 * Create an isolated plugin registry, optionally backed by a parent registry.
 * When a lookup misses the scoped registry, it falls through to the parent —
 * letting consumers (e.g. page-builder) override specific plugin types without
 * duplicating the rest. Pass no parent for a fully standalone registry.
 */
export function createPluginRegistry(parent: PluginRegistry | null = null): PluginRegistry {
  return new PluginRegistryImpl(parent);
}

// Global plugin registry singleton
export const pluginRegistry = new PluginRegistryImpl();

export default pluginRegistry;
