/**
 * efi-code-structure-helpers-duplicated stage 2: Section/index.vue must take
 * its helpers from useBaseStructure() instead of keeping its own copies.
 *
 * The composable module is mocked as a pass-through: the spy records every
 * call and forwards to the real implementation (via `importOriginal`), so a
 * mounted Section behaves exactly as before - this spec only observes that
 * the component now sources its helpers from the composable.
 *
 * Red before the change: Section holds its own unflattenData/flattenData
 * copies and never calls useBaseStructure, so `useBaseStructure` stays
 * uncalled and the source assertions fail. Green after the change.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { nextTick } from 'vue';

const SECTION_SOURCE = resolve(__dirname, '../../../../src/components/structure/Section/index.vue');

vi.mock('../../../../src/composables/useBaseStructure.ts', async importOriginal => {
  const original = (await importOriginal()) as Record<string, unknown>;

  const spy = vi.fn((...args: unknown[]) => {
    const real = original.useBaseStructure as (...a: unknown[]) => unknown;

    return real(...args);
  });

  return { ...original, useBaseStructure: spy };
});

vi.mock('../../../../src/composables/useUiI18n.ts', () => ({
  useUiI18n: () => ({ t: (_section: string, _key: string, fallback?: string) => fallback ?? _key })
}));

import Section from '../../../../src/components/structure/Section/index.vue';
import { useBaseStructure } from '../../../../src/composables/useBaseStructure';

// Minimal mock input object with required interface (same shape as section.spec.ts)
function makeInput(key = 'section_key', options: Record<string, any> = {}) {
  return {
    getKey: () => key,
    getLabel: () => 'Test Section',
    getOption: (name: string, fallback: any = undefined) => options[name] ?? fallback,
    getInputs: () => [],
    toObject: () => ({ key, label: 'Test Section', inputs: [] }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const stubs = {
  EditFormInputs: { template: '<div class="edit-form-inputs-stub" />' }
};

const spy = useBaseStructure as unknown as ReturnType<typeof vi.fn>;

describe('Section uses the useBaseStructure composable (stage 2)', () => {
  beforeEach(() => {
    spy.mockClear();
  });

  const mountSection = (extraProps: Record<string, unknown> = {}) =>
    mount(Section, {
      props: { input: makeInput(), ...extraProps },
      global: { stubs }
    });

  it('calls useBaseStructure exactly once when the section mounts', async () => {
    mountSection();
    await nextTick();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(expect.anything(), expect.anything());
  });

  it('still exposes the composable-backed helpers on the instance', () => {
    const wrapper = mountSection({
      modelValue: { section_key: { child: 'x' }, other: 'ignored' },
      options: { isFlatten: false }
    });

    expect(wrapper.vm.isFlattenResolved).toBe(false);
    // currentData still comes from the same unflatten logic the composable returns
    expect(wrapper.vm.currentData).toEqual({ child: 'x' });

    // Composable-only bindings: if setup() stopped returning useBaseStructure
    // these disappear, so this assertion fails on a revert.
    expect(typeof wrapper.vm.emitStructureUpdate).toBe('function');
    expect(wrapper.vm.inputLabel).toBe('Test Section');
  });

  it('holds no helper copies of its own: no unflattenData/flattenData function in the source', () => {
    const source = readFileSync(SECTION_SOURCE, 'utf8');
    // Match the <script> block only: the regexes would also hit a reverted copy
    // hidden in a template/comment string and report a false pass.
    const script = source.match(/<script>([\s\S]*?)<\/script>/)?.[1] ?? '';

    expect(script).not.toMatch(/unflattenData\s*\(/);
    expect(script).not.toMatch(/flattenData\s*\(/);
  });
});
