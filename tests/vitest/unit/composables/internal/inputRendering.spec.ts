import { describe, it, expect } from 'vitest';
import {
  isStructureInput,
  getRenderedComponent,
  getAdapterName,
  getInputKey
} from '../../../../../src/composables/internal/inputRendering';

const emptyRegistry = { get: (_: string) => undefined } as any;

describe('isStructureInput', () => {
  it('returns false for null/undefined', () => {
    expect(isStructureInput(null)).toBe(false);
    expect(isStructureInput(undefined)).toBe(false);
  });

  it('delegates to input.isStructure() when present', () => {
    expect(isStructureInput({ isStructure: () => true })).toBe(true);
    expect(isStructureInput({ isStructure: () => false })).toBe(false);
  });

  it('recognises structural types via getType', () => {
    expect(isStructureInput({ getType: () => 'tabs' })).toBe(true);
    expect(isStructureInput({ getType: () => 'columns' })).toBe(true);
    expect(isStructureInput({ getType: () => 'accordion' })).toBe(true);
  });

  it('returns false for scalar input types', () => {
    expect(isStructureInput({ getType: () => 'text' })).toBe(false);
    expect(isStructureInput({ getType: () => 'select' })).toBe(false);
  });

  it('reads type from schema fallback when getType absent', () => {
    expect(isStructureInput({ schema: { type: 'tabs' } })).toBe(true);
    expect(isStructureInput({ type: 'text' })).toBe(false);
  });
});

describe('getRenderedComponent', () => {
  it('returns div for null input', () => {
    expect(getRenderedComponent(null, emptyRegistry)).toBe('div');
  });

  it('maps built-in types to PascalCase components', () => {
    expect(getRenderedComponent({ getType: () => 'text' }, emptyRegistry)).toBe('TextInput');
    expect(getRenderedComponent({ getType: () => 'select' }, emptyRegistry)).toBe('SelectInput');
    expect(getRenderedComponent({ getType: () => 'tabs' }, emptyRegistry)).toBe('Tabs');
  });

  it('registry override wins over built-in map', () => {
    const registry = { get: (t: string) => t === 'text' ? 'CustomText' : undefined } as any;

    expect(getRenderedComponent({ getType: () => 'text' }, registry)).toBe('CustomText');
  });

  it('returns raw type when neither registry nor built-in map has it', () => {
    expect(getRenderedComponent({ getType: () => 'unknown-x' }, emptyRegistry)).toBe('unknown-x');
  });
});

describe('getAdapterName', () => {
  it('defaults to bootstrap when adapter missing', () => {
    expect(getAdapterName(undefined)).toBe('bootstrap');
  });

  it('preserves v3 vs v2 for bootstrap (regression: prev collapsed both to bootstrap)', () => {
    expect(getAdapterName('bootstrap-vue')).toBe('bootstrap');
    expect(getAdapterName('bootstrap-vue-next')).toBe('bootstrap3');
    expect(getAdapterName('bootstrap3')).toBe('bootstrap3');
  });

  it('handles vuetify versions', () => {
    expect(getAdapterName('vuetify')).toBe('vuetify');
    expect(getAdapterName('vuetify3')).toBe('vuetify3');
  });

  it('recognises tailwind and native', () => {
    expect(getAdapterName('tailwind')).toBe('tailwind');
    expect(getAdapterName('native')).toBe('native');
  });

  it('falls back to native for anything else', () => {
    expect(getAdapterName('unknown-adapter')).toBe('native');
    expect(getAdapterName('' as any)).toBe('bootstrap');
  });
});

describe('getInputKey', () => {
  it('returns getKey() result', () => {
    expect(getInputKey({ getKey: () => 'foo' }, 3)).toBe('foo');
  });

  it('falls back to input_<index> when getKey absent', () => {
    expect(getInputKey({}, 5)).toBe('input_5');
  });

  it('produces DOM id form when withId=true', () => {
    expect(getInputKey({ getKey: () => 'foo' }, 3, true)).toBe('input_foo_3');
  });
});
