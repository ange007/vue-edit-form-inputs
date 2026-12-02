/**
 * efi-code-structure-helpers-duplicated stage 6: SwitchSection.vue must take its
 * helpers from useBaseStructure() instead of keeping its own copies.
 *
 * The composable module is mocked as a pass-through: the spy records every call
 * and forwards to the real implementation (via `importOriginal`), so a mounted
 * SwitchSection behaves exactly as before - this spec only observes that the
 * component now sources its helpers from the composable.
 *
 * Red before the change: SwitchSection holds its own unflattenData/flattenData/t
 * and friend copies and never calls useBaseStructure, so the spy stays uncalled
 * and the source assertions fail. Green after the change.
 *
 * SwitchSection (like Section, List and Columns, unlike Tabs) passes no options
 * object: it keeps the strict `options.useClearKey === true` reading, so
 * `clearKeyWhenFlattened` must stay absent.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { nextTick } from 'vue';

const SWITCH_SECTION_SOURCE = resolve(__dirname, '../../../../src/components/structure/SwitchSection.vue');

vi.mock('../../../../src/composables/useBaseStructure.ts', async importOriginal => {
  const original = (await importOriginal()) as Record<string, unknown>;

  const spy = vi.fn((...args: unknown[]) => {
    const real = original.useBaseStructure as (...a: unknown[]) => unknown;

    return real(...args);
  });

  return { ...original, useBaseStructure: spy };
});

import SwitchSection from '../../../../src/components/structure/SwitchSection.vue';
import { useBaseStructure } from '../../../../src/composables/useBaseStructure';

function makeSwitchInput(key = 'feature', opts: Record<string, any> = {}, inputs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'Enable Feature',
    getOption: (name: string, fallback: any = undefined) => {
      const defaults: Record<string, any> = {
        defaultEnabled: false,
        clearDataOnDisable: false,
        showDescription: true,
        useCardStyling: true,
        description: '',
        contentLabel: '',
        showAlternativeContent: false,
        alternativeText: 'Section is disabled',
        ...opts
      };
      return name in defaults ? defaults[name] : fallback;
    },
    getInputs: () => inputs,
    toObject: () => ({ key, inputs }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const globalStubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' }
};

const spy = useBaseStructure as unknown as ReturnType<typeof vi.fn>;

describe('SwitchSection uses the useBaseStructure composable (stage 6)', () => {
  beforeEach(() => {
    spy.mockClear();
  });

  const mountSwitch = (extraProps: Record<string, unknown> = {}) =>
    mount(SwitchSection, {
      props: {
        input: makeSwitchInput(),
        value: {},
        ...extraProps
      },
      global: { stubs: globalStubs }
    });

  it('calls useBaseStructure exactly once when the switch section mounts', async () => {
    mountSwitch();
    await nextTick();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(expect.anything(), expect.any(Function));
  });

  it('passes no options object (SwitchSection keeps the strict useClearKey reading)', () => {
    mountSwitch();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]).toHaveLength(2);
  });

  it('still renders switch section behaviour on top of the composable-backed helpers', async () => {
    const wrapper = mountSwitch({
      modelValue: { enabled: true, data: { option: 'val' } },
      input: makeSwitchInput('feature', {}, [{ getKey: () => 'x', getLabel: () => 'X' }])
    });
    await nextTick();

    // Template-side helpers backed by the composable snapshot
    expect(wrapper.vm.isEnabled).toBe(true);
    expect(wrapper.vm.currentData).toEqual({ option: 'val' });
    expect(wrapper.vm.shouldShowSection).toBe(true);
    expect(wrapper.find('.eft-stub').exists()).toBe(true);

    // emitStructureUpdate still flows through the composable's emitStructureUpdate
    const vm = wrapper.vm as any;
    vm.onNestedUpdate({ setting: 'value' });
    await nextTick();
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    expect(wrapper.emitted('update:value')).toBeTruthy();
    expect(wrapper.emitted('update:data')).toBeTruthy();
    expect(wrapper.emitted('input')).toBeTruthy();
  });

  it('keeps the strict options.useClearKey === true reading', () => {
    expect(mountSwitch({ options: { isFlatten: true } }).vm.useClearKey).toBe(false);
    expect(mountSwitch({ options: { useClearKey: true } }).vm.useClearKey).toBe(true);
  });

  it('exposes the composable snapshots for adapter and option lookup', () => {
    const base = mountSwitch();

    expect(base.vm.resolvedAdapter).toBe('native');
    expect(base.vm.isNativeMode).toBe(true);

    const named = mountSwitch({ uiAdapter: { name: 'bootstrap' } });
    expect(named.vm.resolvedAdapter).toBe('bootstrap');
    expect(named.vm.isNativeMode).toBe(false);

    // getInputOption is authoritative on input.getOption when present
    expect((base.vm as any).getInputOption('anything', 'fallback-value')).toBe('fallback-value');
  });

  it('holds no helper copies of its own: no helper function definitions in the source', () => {
    const source = readFileSync(SWITCH_SECTION_SOURCE, 'utf8');

    // A helper "copy" is a function *body*, not a call: SwitchSection legitimately
    // calls this.emitStructureUpdate() (supplied by the composable), so the
    // assertion targets a definition (`name(...) {`), never a call.
    for (const name of [
      'unflattenData',
      'flattenData',
      'emitStructureUpdate',
      'getInitialValue',
      'getInputsFromInput',
      'getSchemaFromInput',
      'updateRequestParams'
    ]) {
      expect(source, `definition of ${name}`).not.toMatch(new RegExp(`${name}\\s*\\([^)]*\\)\\s*\\{`));
    }
    // The composable takes over locale resolution; the local t() method and
    // its getEFITexts import must be gone.
    expect(source).not.toMatch(/getEFITexts/);
    expect(source, 'definition of t').not.toMatch(/\bt\s*\(section,\s*key,\s*fallback\s*\)\s*\{/);

    // And the component really does source its helpers from the composable.
    expect(source).toMatch(/useBaseStructure/);

    // Robust companion: the component options no longer carry the helper
    // methods/computeds at all — they now come from useBaseStructure.
    const component = SwitchSection as unknown as {
      methods?: Record<string, unknown>;
      computed?: Record<string, unknown>;
    };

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
      expect(component.methods?.[name], `SwitchSection.methods.${name}`).toBeUndefined();
    }

    for (const name of ['resolvedAdapter', 'isNativeMode', 'getInputOption', 'inputLabel', 'isDisabled', 'hasErrors']) {
      expect(component.computed?.[name], `SwitchSection.computed.${name}`).toBeUndefined();
    }
  });
});
