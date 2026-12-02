/**
 * efi-code-structure-helpers-duplicated stage 5: Columns.vue must take its
 * helpers from useBaseStructure() instead of keeping its own copies.
 *
 * The composable module is mocked as a pass-through: the spy records every call
 * and forwards to the real implementation (via `importOriginal`), so a mounted
 * Columns behaves exactly as before - this spec only observes that the
 * component now sources its helpers from the composable.
 *
 * Red before the change: Columns holds its own unflattenData/flattenData/t and
 * friend copies and never calls useBaseStructure, so the spy stays uncalled and
 * the source assertions fail. Green after the change.
 *
 * Columns (like Section and List, unlike Tabs) passes no options object: it
 * keeps the strict `options.useClearKey === true` reading, so
 * `clearKeyWhenFlattened` must stay absent.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { nextTick } from 'vue';

const COLUMNS_SOURCE = resolve(__dirname, '../../../../src/components/structure/Columns.vue');

vi.mock('../../../../src/composables/useBaseStructure.ts', async importOriginal => {
  const original = (await importOriginal()) as Record<string, unknown>;

  const spy = vi.fn((...args: unknown[]) => {
    const real = original.useBaseStructure as (...a: unknown[]) => unknown;

    return real(...args);
  });

  return { ...original, useBaseStructure: spy };
});

import Columns from '../../../../src/components/structure/Columns.vue';
import { useBaseStructure } from '../../../../src/composables/useBaseStructure';

function makeColumnInput(key: string, inputSchemas: { type: string; key: string }[]) {
  return {
    getKey: () => key,
    getLabel: () => key,
    getOption: (_name: string, fallback: any = undefined) => fallback,
    getInputs: () =>
      inputSchemas.map(s => ({
        getKey: () => s.key,
        getType: () => s.type,
        getLabel: () => s.key,
        toObject: () => s,
        isDisabled: () => false,
        hasErrors: () => false
      })),
    toObject: () => ({ key, inputs: inputSchemas }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

function makeColumnsInput(columns: ReturnType<typeof makeColumnInput>[], opts: Record<string, any> = {}) {
  return {
    getKey: () => 'columns_input',
    getLabel: () => 'Columns',
    getOption: (name: string, fallback: any = undefined) => (name in opts ? opts[name] : fallback),
    getInputs: () => columns,
    toObject: () => ({ key: 'columns_input', inputs: columns }),
    isDisabled: () => false,
    hasErrors: () => false
  };
}

const stubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' }
};

const spy = useBaseStructure as unknown as ReturnType<typeof vi.fn>;

describe('Columns uses the useBaseStructure composable (stage 5)', () => {
  beforeEach(() => {
    spy.mockClear();
  });

  const mountColumns = (extraProps: Record<string, unknown> = {}) =>
    mount(Columns, {
      props: {
        input: makeColumnsInput([makeColumnInput('col1', [{ type: 'text', key: 'name' }])]),
        value: {},
        ...extraProps
      },
      global: { stubs }
    });

  it('calls useBaseStructure exactly once when the columns mount', async () => {
    mountColumns();
    await nextTick();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(expect.anything(), expect.any(Function));
  });

  it('passes no options object (Columns keeps the strict useClearKey reading, unlike Tabs)', () => {
    mountColumns();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]).toHaveLength(2);
  });

  it('still renders columns behaviour on top of the composable-backed helpers', async () => {
    const input = makeColumnsInput([
      makeColumnInput('col1', [{ type: 'text', key: 'name' }]),
      makeColumnInput('col2', [{ type: 'text', key: 'city' }])
    ]);

    const wrapper = mountColumns({ input, value: { name: 'Alice', city: '' } });
    await nextTick();

    // Template-side helpers backed by the composable snapshot
    expect(wrapper.vm.inputLabel).toBe('Columns');
    expect(wrapper.vm.isDisabled).toBe(false);
    expect(wrapper.vm.hasErrors).toBe(false);
    expect((wrapper.vm as any).columns.length).toBe(2);
    expect(wrapper.find('.eft-stub').exists()).toBe(true);

    // data() still reads getInitialValue() from the composable
    const vm = wrapper.vm as any;
    expect(vm.currentData).toEqual({ name: 'Alice', city: '' });

    // emitStructureUpdate still flows through the composable's emitStructureUpdate
    vm.onColumnUpdate({ name: 'Bob' });
    await nextTick();
    expect(vm.currentData.name).toBe('Bob');
    expect(vm.currentData.city).toBe('');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    expect(wrapper.emitted('update:value')).toBeTruthy();
    expect(wrapper.emitted('update:data')).toBeTruthy();
    expect(wrapper.emitted('input')).toBeTruthy();
  });

  it('keeps the strict options.useClearKey === true reading (no flatten influence)', () => {
    // Composable default: clearKey is only true when options.useClearKey === true.
    // Columns' columnOptions always advertises isFlatten: true to children, so
    // without clearKeyWhenFlattened the reading must stay strict.
    expect(mountColumns({ options: { isFlatten: true } }).vm.useClearKey).toBe(false);
    expect(mountColumns({ options: { useClearKey: true } }).vm.useClearKey).toBe(true);
  });

  it('exposes the composable snapshots for adapter and option lookup', () => {
    const base = mountColumns();

    expect(base.vm.resolvedAdapter).toBe('native');
    expect(base.vm.isNativeMode).toBe(true);

    const named = mountColumns({ uiAdapter: { name: 'bootstrap' } });
    expect(named.vm.resolvedAdapter).toBe('bootstrap');
    expect(named.vm.isNativeMode).toBe(false);

    // getInputOption is authoritative on input.getOption when present
    expect((base.vm as any).getInputOption('anything', 'fallback-value')).toBe('fallback-value');
    // ...and only then falls through to options (input without getOption)
    const inputWithoutGetOption = {
      getKey: () => 'columns_input',
      getLabel: () => 'Columns',
      getInputs: () => [makeColumnInput('col1', [{ type: 'text', key: 'name' }])],
      toObject: () => ({ key: 'columns_input', inputs: [] }),
      isDisabled: () => false,
      hasErrors: () => false
    };

    expect(
      (mountColumns({ input: inputWithoutGetOption, options: { anything: 'from-options' } }).vm as any).getInputOption(
        'anything'
      )
    ).toBe('from-options');
  });

  it('holds no helper copies of its own: no helper function definitions in the source', () => {
    const source = readFileSync(COLUMNS_SOURCE, 'utf8');

    // A helper "copy" is a function *body*, not a call: Columns legitimately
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
    const component = Columns as unknown as {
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
      expect(component.methods?.[name], `Columns.methods.${name}`).toBeUndefined();
    }

    for (const name of ['resolvedAdapter', 'isNativeMode', 'getInputOption', 'inputLabel', 'isDisabled', 'hasErrors']) {
      expect(component.computed?.[name], `Columns.computed.${name}`).toBeUndefined();
    }
  });
});
