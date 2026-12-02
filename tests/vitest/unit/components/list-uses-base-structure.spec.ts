/**
 * efi-code-structure-helpers-duplicated stage 4: List/index.vue must take its
 * helpers from useBaseStructure() instead of keeping its own copies.
 *
 * The composable module is mocked as a pass-through: the spy records every call
 * and forwards to the real implementation (via `importOriginal`), so a mounted
 * List behaves exactly as before - this spec only observes that the component
 * now sources its helpers from the composable.
 *
 * Red before the change: List holds its own unflattenData/flattenData copies
 * and never calls useBaseStructure, so the spy stays uncalled and the source
 * assertions fail. Green after the change.
 *
 * List (unlike Tabs) passes no options object: it keeps the strict
 * `options.useClearKey === true` reading, so `clearKeyWhenFlattened` must stay
 * absent.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { nextTick } from 'vue';

const LIST_SOURCE = resolve(__dirname, '../../../../src/components/structure/List/index.vue');

vi.mock('../../../../src/composables/useBaseStructure.ts', async importOriginal => {
  const original = (await importOriginal()) as Record<string, unknown>;

  const spy = vi.fn((...args: unknown[]) => {
    const real = original.useBaseStructure as (...a: unknown[]) => unknown;

    return real(...args);
  });

  return { ...original, useBaseStructure: spy };
});

import List from '../../../../src/components/structure/List/index.vue';
import { useBaseStructure } from '../../../../src/composables/useBaseStructure';

function makeListInput(key = 'items', opts: Record<string, any> = {}, inputs: any[] = []) {
  return {
    getKey: () => key,
    getLabel: () => 'My List',
    getOption: (name: string, fallback: any = undefined) => {
      const defaults: Record<string, any> = {
        allowAdd: true,
        allowRemove: true,
        allowReorder: true,
        allowSort: true,
        allowDuplicate: true,
        allowClearAll: true,
        showItemHeaders: true,
        showItemCount: true,
        showListInfo: true,
        minItems: 0,
        maxItems: null,
        addButtonText: 'Add Item',
        emptyText: 'No items yet.',
        itemLabelTemplate: 'Item {index}',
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

const stubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' },
  ListHeader: { template: '<div class="list-header-stub"><slot name="controls" /></div>' },
  ListEmptyState: { template: '<div class="list-empty-stub"><slot name="action" /></div>' },
  ListItem: { template: '<div class="list-item-stub"><slot /></div>' }
};

const spy = useBaseStructure as unknown as ReturnType<typeof vi.fn>;

describe('List uses the useBaseStructure composable (stage 4)', () => {
  beforeEach(() => {
    spy.mockClear();
  });

  const mountList = (extraProps: Record<string, unknown> = {}) =>
    mount(List, {
      props: { input: makeListInput(), ...extraProps },
      global: { stubs }
    });

  it('calls useBaseStructure exactly once when the list mounts', async () => {
    mountList();
    await nextTick();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(expect.anything(), expect.any(Function));
  });

  it('passes no options object (List keeps the strict useClearKey reading, unlike Tabs)', () => {
    mountList();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]).toHaveLength(2);
  });

  it('still renders list behaviour on top of the composable-backed helpers', async () => {
    const wrapper = mountList({
      value: [{ _key: 'k1', name: 'Alice' }],
      options: { locale: 'en', isFlatten: false }
    });
    await nextTick();

    // Template-side helpers backed by the composable snapshot
    expect(wrapper.vm.isDisabled).toBe(false);
    expect(wrapper.vm.hasErrors).toBe(false);
    expect(wrapper.vm.inputLabel).toBe('My List');
    expect(wrapper.find('.list-item-stub').exists()).toBe(true);

    // emitUpdate still flows through the composable's emitStructureUpdate
    (wrapper.vm as any).clearAll();
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
    expect(wrapper.emitted('update:value')).toBeTruthy();
    expect(wrapper.emitted('update:data')).toBeTruthy();
    expect(wrapper.emitted('input')).toBeTruthy();
  });

  it('keeps the strict options.useClearKey === true reading (no flatten influence)', () => {
    // Composable default: clearKey is only true when options.useClearKey === true
    expect(mountList({ options: { isFlatten: true } }).vm.useClearKey).toBe(false);
    expect(mountList({ options: { useClearKey: true } }).vm.useClearKey).toBe(true);
  });

  it('holds no helper copies of its own: no helper function definitions in the source', () => {
    const source = readFileSync(LIST_SOURCE, 'utf8');

    // A helper "copy" is a function *body*, not a call: List legitimately calls
    // this.emitStructureUpdate() (supplied by the composable), so the assertion
    // targets a definition (`name(...) {`), never a call.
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

    // Robust companion: the component options no longer carry the helper methods,
    // computed or function-form at all — they now come from useBaseStructure.
    const component = List as unknown as {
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
      expect(component.methods?.[name], `List.methods.${name}`).toBeUndefined();
    }

    for (const name of ['resolvedAdapter', 'isNativeMode', 'getInputOption', 'inputLabel', 'isDisabled', 'hasErrors']) {
      expect(component.computed?.[name], `List.computed.${name}`).toBeUndefined();
    }
  });
});
