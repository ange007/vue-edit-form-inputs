/**
 * efi-code-structure-helpers-duplicated stage 3: Tabs/index.vue must take its
 * helpers from useBaseStructure({ clearKeyWhenFlattened: true }) instead of
 * keeping its own copies.
 *
 * The composable module is mocked as a pass-through: the spy records every call
 * and forwards to the real implementation (via `importOriginal`), so a mounted
 * Tabs behaves exactly as before - this spec only observes that the component
 * now sources its helpers from the composable, and with which option.
 *
 * Red before the change: Tabs holds its own unflattenData/flattenData copies
 * and never calls useBaseStructure, so the spy stays uncalled and the source
 * assertions fail. Green after the change.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const TABS_SOURCE = resolve(__dirname, '../../../../src/components/structure/Tabs/index.vue');

vi.mock('../../../../src/composables/useBaseStructure.ts', async importOriginal => {
  const original = (await importOriginal()) as Record<string, unknown>;

  const spy = vi.fn((...args: unknown[]) => {
    const real = original.useBaseStructure as (...a: unknown[]) => unknown;

    return real(...args);
  });

  return { ...original, useBaseStructure: spy };
});

import Tabs from '../../../../src/components/structure/Tabs/index.vue';
import { useBaseStructure } from '../../../../src/composables/useBaseStructure';

const TAB_SCHEMA = [
  { key: 'general', label: 'General', inputs: [{ type: 'text', key: 'name', label: 'Name' }] },
  { key: 'advanced', label: 'Advanced', inputs: [{ type: 'text', key: 'code', label: 'Code' }] }
];

function makeInput(key = 'tabs_input', options: Record<string, any> = {}) {
  return {
    getKey: () => key,
    getLabel: () => 'Tabs',
    getOption: (name: string, fallback: any = undefined) => options[name] ?? fallback,
    getInputs: () => [],
    toObject: () => ({ key, tabs: TAB_SCHEMA }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const stubs = {
  EditFormInputs: { template: '<div class="edit-form-inputs-stub" />' },
  component: { template: '<div />' }
};

const spy = useBaseStructure as unknown as ReturnType<typeof vi.fn>;

describe('Tabs uses the useBaseStructure composable (stage 3)', () => {
  beforeEach(() => {
    spy.mockClear();
  });

  const mountTabs = (extraProps: Record<string, unknown> = {}) =>
    mount(Tabs, {
      props: { input: makeInput(), ...extraProps },
      global: { stubs }
    });

  it('calls useBaseStructure once, with clearKeyWhenFlattened set (Tabs keeps its own clear-key reading)', async () => {
    mountTabs();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(
      expect.anything(),
      expect.any(Function),
      expect.objectContaining({ clearKeyWhenFlattened: true })
    );
  });

  it('exposes the composable-backed clear-key model in both flatten modes', () => {
    const flat = mountTabs({ options: { isFlatten: true } });
    expect(flat.vm.useClearKey).toBe(true);

    const structured = mountTabs({ options: { isFlatten: false } });
    expect(structured.vm.useClearKey).toBe(false);
  });

  it('still reads tab data through the composable unflattenData in flatten mode', () => {
    const wrapper = mountTabs({
      modelValue: { name: 'Alice', code: 'X1' },
      options: { isFlatten: true }
    });

    expect((wrapper.vm as unknown as Record<string, (...a: unknown[]) => unknown>).getTabData(0)).toEqual({
      name: 'Alice',
      code: 'X1'
    });
  });

  it('keeps its own isFlattenResolved resolver with the true fallback', () => {
    const wrapper = mountTabs();

    expect(wrapper.vm.isFlattenResolved).toBe(true);
  });

  it('holds no helper copies of its own: no unflattenData/flattenData function in the source', () => {
    const source = readFileSync(TABS_SOURCE, 'utf8');

    // A helper "copy" is a function *body*, not a call: Tabs legitimately calls
    // this.flattenData()/this.unflattenData() (supplied by the composable), so the
    // assertion targets a definition (`name(...) {`), never a call.
    expect(source).not.toMatch(/unflattenData\s*\([^)]*\)\s*\{/);
    expect(source).not.toMatch(/flattenData\s*\([^)]*\)\s*\{/);

    // Robust companion: the component options no longer carry the helper methods
    // at all — they now come from useBaseStructure. getTabData/onTabUpdate call the
    // composable-backed methods via `this.*`, so their mere absence here is proof
    // the component sources them from the composable.
    const methods = (Tabs as unknown as { methods?: Record<string, unknown> }).methods || {};

    for (const name of [
      'unflattenData',
      'flattenData',
      'emitStructureUpdate',
      'getInitialValue',
      'getInputsFromInput',
      'getSchemaFromInput',
      'updateRequestParams',
      't'
    ]) {
      expect(methods[name], `Tabs.methods.${name}`).toBeUndefined();
    }
  });
});
