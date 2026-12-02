/**
 * Plugin contract test.
 *
 * Universal verification that any component matching the InputPlugin interface
 * can be registered, looked up, and resolved by InputFactory. Treats
 * pluginRegistry + InputFactory as a black-box contract for downstream
 * extension authors (e.g. resources/js/src/components/vue-form-inputs-plugins).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { defineComponent, h } from 'vue';
import { pluginRegistry, InputPlugin } from '../../../../src/core/PluginRegistry';
import { InputFactory } from '../../../../src/core/InputFactory';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';

const makePlugin = (overrides: Partial<InputPlugin> = {}): InputPlugin => ({
  name: 'TestCustomInput',
  type: 'test-custom',
  kind: 'input',
  component: defineComponent({
    name: 'TestCustomInput',
    props: { modelValue: { default: '' } },
    emits: ['update:modelValue'],
    render() {
      return h('input', {
        value: this.modelValue,
        onInput: (e: any) => (this as any).$emit('update:modelValue', e.target.value)
      });
    }
  }),
  ...overrides
});

describe('Plugin contract', () => {
  beforeEach(() => pluginRegistry.clear());

  it('accepts a minimal plugin descriptor (name, type, component)', () => {
    const plugin = makePlugin();
    expect(() => pluginRegistry.register(plugin)).not.toThrow();
    expect(pluginRegistry.has('test-custom')).toBe(true);
  });

  it('accepts a full plugin descriptor (with kind, dependencies, version, tags)', () => {
    const plugin = makePlugin({
      description: 'Test plugin',
      kind: 'input',
      version: '1.2.3',
      dependencies: ['leaflet'],
      tags: ['map']
    });
    pluginRegistry.register(plugin);
    expect(pluginRegistry.getPlugin('test-custom')).toEqual(plugin);
  });

  it('overwrites a previous registration of the same type and bumps version', () => {
    const v0 = pluginRegistry.version;
    pluginRegistry.register(makePlugin());
    pluginRegistry.register(makePlugin({ name: 'TestCustomInputV2' }));
    expect(pluginRegistry.getPlugin('test-custom')?.name).toBe('TestCustomInputV2');
    expect(pluginRegistry.version).toBeGreaterThan(v0);
  });

  it('unregister removes the plugin', () => {
    pluginRegistry.register(makePlugin());
    pluginRegistry.unregister('test-custom');
    expect(pluginRegistry.has('test-custom')).toBe(false);
    expect(pluginRegistry.get('test-custom')).toBeNull();
  });

  it('getAll returns a copy (mutating the result does not affect the registry)', () => {
    pluginRegistry.register(makePlugin());
    const snapshot = pluginRegistry.getAll();
    snapshot.delete('test-custom');
    expect(pluginRegistry.has('test-custom')).toBe(true);
  });

  it('supports multi-plugin registration including plugins that extend the canonical InputType', () => {
    pluginRegistry.register(makePlugin({ type: 'date-time', name: 'DateTimePlugin' }));
    pluginRegistry.register(makePlugin({ type: 'date-range', name: 'DateRangePlugin' }));
    expect(pluginRegistry.has('date-time')).toBe(true);
    expect(pluginRegistry.has('date-range')).toBe(true);
    const all = pluginRegistry.getAll();
    expect(all.size).toBe(2);
  });

  it('InputFactory uses the registry to resolve custom types', async () => {
    pluginRegistry.register(makePlugin({ type: 'fancy-text' }));
    const factory = new InputFactory(new ValidationEngine());
    const input = await factory.createInput({ type: 'fancy-text', key: 'foo' } as any);
    expect(input).toBeTruthy();
    expect(input.getType()).toBe('fancy-text');
  });

  it('InputFactory falls back gracefully for unknown types not in registry', async () => {
    const factory = new InputFactory(new ValidationEngine());
    // Unknown type should either throw or return null — verify it does not silently
    // produce a working input that masks the schema error.
    let threw = false;
    let result: any = null;
    try {
      result = await factory.createInput({ type: 'utterly-unknown-zzz', key: 'x' } as any);
    } catch {
      threw = true;
    }
    expect(threw || !result).toBe(true);
  });
});
