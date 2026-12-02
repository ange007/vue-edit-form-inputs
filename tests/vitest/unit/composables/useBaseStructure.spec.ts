import { describe, expect, it, vi } from 'vitest';

import { useBaseStructure } from '../../../../src/composables/useBaseStructure';

const unwrapped = (value: unknown) =>
  (value as { __v_isRef: boolean; value?: unknown })?.__v_isRef === true ? (value as { value: unknown }).value : value;

const makeProps = (overrides: Record<string, any> = {}) => ({
  input: {
    getOption: vi.fn((key: string, def?: unknown) => {
      const opts = overrides.options || {};
      return key in opts ? opts[key] : def;
    })
  },
  modelValue: {},
  options: {},
  requestParams: {},
  uiAdapter: null,
  ...overrides
});

describe('useBaseStructure', () => {
  it('exposes the full set of structure helpers', () => {
    const s = useBaseStructure(makeProps(), () => {});

    expect(unwrapped(s.resolvedAdapter)).toBe('native');
    expect(unwrapped(s.isNativeMode)).toBe(true);
    expect(unwrapped(s.useClearKey)).toBe(false);
    expect(typeof s.getInputOption).toBe('function');
    expect(unwrapped(s.inputLabel)).toBe('');
    expect(unwrapped(s.isDisabled)).toBe(false);
    expect(unwrapped(s.hasErrors)).toBe(false);
    expect(typeof s.getInitialValue).toBe('function');
    expect(typeof s.getInputsFromInput).toBe('function');
    expect(typeof s.getSchemaFromInput).toBe('function');
    expect(typeof s.flattenData).toBe('function');
    expect(typeof s.unflattenData).toBe('function');
    expect(typeof s.updateRequestParams).toBe('function');
    expect(typeof s.t).toBe('function');
    expect(typeof s.emitStructureUpdate).toBe('function');
  });

  it('resolves the uiAdapter exactly as Section does', () => {
    const s = useBaseStructure(makeProps(), () => {});
    expect(unwrapped(s.resolvedAdapter)).toBe('native');
    expect(unwrapped(s.isNativeMode)).toBe(true);
    expect(unwrapped(s.useClearKey)).toBe(false);
  });

  it('routes the duplicate-key warning through options.warn when it is given', () => {
    const warn = vi.fn();
    const props = makeProps();
    props.options = { useClearKey: true };
    props.modelValue = { name: 'old' };
    const s = useBaseStructure(props, () => {}, { warn });

    s.flattenData({ name: 'new' }, 'section1');

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('Duplicate key');
  });

  it('keeps the default console.warn sink when options.warn is absent', () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const props = makeProps();
    props.options = { useClearKey: true };
    props.modelValue = { name: 'old' };
    const s = useBaseStructure(props, () => {});

    s.flattenData({ name: 'new' }, 'section1');

    expect(consoleWarn).toHaveBeenCalledTimes(1);
    consoleWarn.mockRestore();
  });

  it('resolves a named uiAdapter string and object { name }', () => {
    const s = useBaseStructure(makeProps({ uiAdapter: 'bootstrap' }), () => {});
    expect(unwrapped(s.resolvedAdapter)).toBe('bootstrap');
    expect(unwrapped(s.isNativeMode)).toBe(false);

    const s2 = useBaseStructure(makeProps({ uiAdapter: { name: 'custom' } }), () => {});
    expect(unwrapped(s2.resolvedAdapter)).toBe('custom');
    expect(unwrapped(s2.isNativeMode)).toBe(false);
  });

  it('returns computed snapshots that track later prop changes', () => {
    const props = makeProps();
    const s = useBaseStructure(props, () => {});

    props.uiAdapter = 'bootstrap';
    props.input = { label: 'Name', disabled: true, hasErrors: () => true } as any;
    props.options = { useClearKey: true };

    expect(unwrapped(s.resolvedAdapter)).toBe('bootstrap');
    expect(unwrapped(s.isNativeMode)).toBe(false);
    expect(unwrapped(s.inputLabel)).toBe('Name');
    expect(unwrapped(s.isDisabled)).toBe(true);
    expect(unwrapped(s.hasErrors)).toBe(true);
    expect(unwrapped(s.useClearKey)).toBe(true);
  });

  it("resolves the adapter name to native when uiAdapter has no name, but keeps Section's strict isNativeMode", () => {
    // isNativeMode is `uiAdapter === 'native' || !uiAdapter` in all five
    // structure components: a nameless object resolves to the native adapter
    // yet is not in native mode.
    const s = useBaseStructure(makeProps({ uiAdapter: {} as any }), () => {});
    expect(unwrapped(s.resolvedAdapter)).toBe('native');
    expect(unwrapped(s.isNativeMode)).toBe(false);
  });

  it('reads options through input.getOption and falls back to options', () => {
    const s = useBaseStructure(makeProps({ options: { placeholder: 'ph' } }), () => {});
    expect(s.getInputOption('placeholder')).toBe('ph');
    expect(s.getInputOption('missing', 'def')).toBe('def');
  });

  it('reads the label through input.getLabel() and falls back to the label property', () => {
    const s = useBaseStructure(
      makeProps({
        input: { getLabel: () => 'From getter' } as any
      }),
      () => {}
    );
    expect(unwrapped(s.inputLabel)).toBe('From getter');

    const s2 = useBaseStructure(makeProps({ input: { label: 'From prop' } as any }), () => {});
    expect(unwrapped(s2.inputLabel)).toBe('From prop');
  });

  it('reads disabled and error state from the input', () => {
    const s = useBaseStructure(
      makeProps({
        input: {
          getOption: vi.fn(() => undefined),
          isDisabled: () => true,
          hasErrors: () => true
        } as any
      }),
      () => {}
    );
    expect(unwrapped(s.isDisabled)).toBe(true);
    expect(unwrapped(s.hasErrors)).toBe(true);
  });

  it('falls back to modelValue, then value, then the given fallback', () => {
    const s1 = useBaseStructure(makeProps({ modelValue: { a: 1 } }), () => {});
    expect(s1.getInitialValue({ z: 0 })).toEqual({ a: 1 });

    const s2 = useBaseStructure(makeProps({ modelValue: null, value: { b: 2 } }), () => {});
    expect(s2.getInitialValue({ z: 0 })).toEqual({ b: 2 });

    const s3 = useBaseStructure(makeProps({ modelValue: null, value: null }), () => {});
    expect(s3.getInitialValue({ z: 0 })).toEqual({ z: 0 });
  });

  it('gets inputs and schema from the input when getters exist, else from properties', () => {
    const s1 = useBaseStructure(
      makeProps({
        input: { getInputs: () => ['i1'], toObject: () => ({ type: 'section' }) } as any
      }),
      () => {}
    );
    expect(s1.getInputsFromInput()).toEqual(['i1']);
    expect(s1.getSchemaFromInput()).toEqual({ type: 'section' });

    const s2 = useBaseStructure(
      makeProps({
        input: { inputs: ['i2'], schema: { type: 'x' } } as any
      }),
      () => {}
    );
    expect(s2.getInputsFromInput()).toEqual(['i2']);
    expect(s2.getSchemaFromInput()).toEqual({ type: 'x' });
  });

  it('useClearKey follows options.useClearKey === true (Section reading)', () => {
    const s = useBaseStructure(makeProps({ options: { useClearKey: true } }), () => {});
    expect(unwrapped(s.useClearKey)).toBe(true);

    const s2 = useBaseStructure(makeProps({ options: { useClearKey: false } }), () => {});
    expect(unwrapped(s2.useClearKey)).toBe(false);
  });

  it('useClearKey is false when options and clearKeyWhenFlattened are both absent', () => {
    const s = useBaseStructure(makeProps(), () => {});
    expect(unwrapped(s.useClearKey)).toBe(false);

    const s2 = useBaseStructure(makeProps({ options: {} }), () => {}, {});
    expect(unwrapped(s2.useClearKey)).toBe(false);
  });

  it('clearKeyWhenFlattened turns useClearKey on when flatten is resolved (Tabs reading)', () => {
    const props = makeProps({ options: { isFlatten: true } });

    const s = useBaseStructure(props, () => {}, { clearKeyWhenFlattened: true });
    expect(unwrapped(s.useClearKey)).toBe(true);

    const s2 = useBaseStructure(props, () => {}, {});
    expect(unwrapped(s2.useClearKey)).toBe(false);
  });

  it('clearKeyWhenFlattened stays off when flatten is not resolved', () => {
    const s = useBaseStructure(makeProps({ options: {} }), () => {}, { clearKeyWhenFlattened: true });
    expect(unwrapped(s.useClearKey)).toBe(false);
  });

  it('flattenData/unflattenData round-trip nested values under a prefix (Section semantics)', () => {
    const source = { name: 'Ada', age: 36, nested: { city: 'Kyiv' } };
    const s = useBaseStructure(makeProps({ modelValue: source }), () => {});

    const flat = s.flattenData(source, 'section1');
    expect(flat).toEqual({
      'section1.name': 'Ada',
      'section1.age': 36,
      'section1.nested': { city: 'Kyiv' }
    });

    expect(s.unflattenData('section1', flat)).toEqual(source);
  });

  it('flattenData warns on duplicates in sourceData only while useClearKey is on (Section semantics)', () => {
    // Section guards the duplicate warning with `useClearKey &&`: with the
    // prefix on, keys are prefixed and no duplicate can occur against sourceData.
    const s = useBaseStructure(makeProps({ modelValue: { different: 1 } }), () => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(() => s.flattenData({ a: 2 }, '', { a: 1 })).not.toThrow();
    expect(warn).not.toHaveBeenCalled();
    expect(s.flattenData({ a: 2 }, 'p', { a: 1 })).toEqual({ 'p.a': 2 });

    const s2 = useBaseStructure(
      makeProps({
        modelValue: { different: 1 },
        options: { useClearKey: true }
      }),
      () => {}
    );

    // Duplicate against the passed sourceData -> warning; against modelValue -> none.
    expect(() => s2.flattenData({ a: 2 }, '', { a: 1 })).not.toThrow();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockClear();

    expect(() => s2.flattenData({ a: 2 }, '', { different: 1 })).not.toThrow();
    expect(warn).not.toHaveBeenCalled();

    warn.mockRestore();
  });

  it('routes the duplicate-key warning through options.warn when given', () => {
    const warn = vi.fn();
    const s = useBaseStructure(makeProps({ modelValue: { name: 'old' }, options: { useClearKey: true } }), () => {}, {
      warn
    });

    s.flattenData({ name: 'new' }, 'section1');

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith('Duplicate key "name" — new value will overwrite previous.');
  });

  it('flattenData with useClearKey drops the prefix and warns on duplicates in sourceData', () => {
    const s = useBaseStructure(
      makeProps({
        modelValue: { name: 'old' },
        options: { useClearKey: true }
      }),
      () => {}
    );
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const flat = s.flattenData({ name: 'new' }, 'section1');
    expect(flat).toEqual({ name: 'new' });
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('unflattenData with useClearKey keeps only top-level keys', () => {
    const s = useBaseStructure(
      makeProps({
        modelValue: { name: 'x', 'a.b': 1 },
        options: { useClearKey: true }
      }),
      () => {}
    );
    expect(s.unflattenData('section1')).toEqual({ name: 'x' });
  });

  it('round-trip is safe for empty input and missing prefix data', () => {
    const s = useBaseStructure(makeProps({ modelValue: {} }), () => {});

    expect(s.flattenData({}, 'p')).toEqual({});
    expect(s.flattenData(null as any, 'p')).toEqual({});
    expect(s.unflattenData('p')).toEqual({});
    expect(s.unflattenData('p', null)).toEqual({});

    // Data without the prefix is dropped (no throw, no data loss in modelValue).
    const s2 = useBaseStructure(makeProps({ modelValue: { other: 1 } }), () => {});
    expect(s2.unflattenData('section1')).toEqual({});
  });

  it('updateRequestParams merges new params into requestParams', () => {
    const emitted: Array<[string, any]> = [];
    const s = useBaseStructure(makeProps({ requestParams: { id: 1 } }), (ev: string, payload: any) => {
      emitted.push([ev, payload]);
    });

    s.updateRequestParams({ page: 2 });

    expect(s.requestParams).toEqual({ id: 1, page: 2 });
    expect(emitted).toContainEqual(['update:requestParams', { id: 1, page: 2 }]);
  });

  it('t resolves locale texts with a fallback chain', () => {
    const s = useBaseStructure(makeProps({ options: { locale: 'uk' } }), () => {});
    expect(typeof s.t('list', 'title')).toBe('string');
    expect(s.t('nope', 'key', 'fallback text')).toBe('fallback text');
  });

  it('emitStructureUpdate forwards the update to v-model style events', () => {
    const emitted: Array<[string, any]> = [];
    const s = useBaseStructure(makeProps(), (ev: string, payload: any) => {
      emitted.push([ev, payload]);
    });
    const payload = { section1: { name: 'Ada' } };

    s.emitStructureUpdate(payload);

    expect(emitted).toContainEqual(['update:modelValue', payload]);
    expect(emitted).toContainEqual(['update:data', payload]);
  });
});
