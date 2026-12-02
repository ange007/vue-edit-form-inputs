import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

// Reset instance counter between tests to avoid "too many instances" warnings
beforeEach(() => {
  resetGlobalEditFormInputs();
});

describe('useEditFormInputs — initialization', () => {
  it('returns an object with expected API keys', () => {
    const api = useEditFormInputs({ initialData: {}, initialSchema: [] });
    expect(api).toBeDefined();
    expect(typeof api.updateData).toBe('function');
    expect(typeof api.validateInputs).toBe('function');
    expect(typeof api.resetForm).toBe('function');
    expect(api.isLoading).toBeDefined();
    expect(api.data).toBeDefined();
    expect(api.errors).toBeDefined();
  });

  it('initializes data from initialData option', () => {
    const api = useEditFormInputs({ initialData: { name: 'Alice', age: 30 } });
    expect(api.data.value).toEqual({ name: 'Alice', age: 30 });
  });

  it('initializes with empty data when no initialData provided', () => {
    const api = useEditFormInputs({});
    expect(api.data.value).toEqual({});
  });

  it('isValid is true initially (no errors)', () => {
    const api = useEditFormInputs({ initialData: { x: 1 } });
    expect(api.isValid.value).toBe(true);
  });

  it('hasChanges is false initially', () => {
    const api = useEditFormInputs({ initialData: {} });
    expect(api.hasChanges.value).toBe(false);
  });

  it('currentLang defaults to "en"', () => {
    const api = useEditFormInputs({});
    expect(api.currentLang.value).toBe('en');
  });
});

describe('useEditFormInputs — updateData', () => {
  it('updates data.value', () => {
    const api = useEditFormInputs({ initialData: { a: 1 } });
    api.updateData({ a: 99, b: 2 });
    expect(api.data.value.a).toBe(99);
    expect(api.data.value.b).toBe(2);
  });

  it('sets hasChanges to true after updateData', () => {
    const api = useEditFormInputs({ initialData: {} });
    api.updateData({ x: 1 });
    expect(api.hasChanges.value).toBe(true);
  });

  it('calls onDataChange callback after update', () => {
    const onDataChange = vi.fn();
    const api = useEditFormInputs({ initialData: {}, onDataChange });
    api.updateData({ field: 'value' });
    expect(onDataChange).toHaveBeenCalledWith(expect.objectContaining({ field: 'value' }));
  });
});

describe('useEditFormInputs — setFlattenMode', () => {
  it('setFlattenMode(false) updates componentOptions.isFlatten', () => {
    const api = useEditFormInputs({ initialData: {} });
    expect(api.componentOptions.value.isFlatten).toBe(true); // default
    api.setFlattenMode(false);
    expect(api.componentOptions.value.isFlatten).toBe(false);
  });

  it('setFlattenMode(true) re-enables flatten', () => {
    const api = useEditFormInputs({ initialData: {} });
    api.setFlattenMode(false);
    api.setFlattenMode(true);
    expect(api.componentOptions.value.isFlatten).toBe(true);
  });
});

describe('useEditFormInputs — updateSchema', () => {
  it('accepts empty schema without error', () => {
    const api = useEditFormInputs({ initialData: {} });
    expect(() => api.updateSchema([])).not.toThrow();
  });

  it('accepts schema array without error', () => {
    const api = useEditFormInputs({ initialData: {} });
    const schema = [{ type: 'text', key: 'name', label: 'Name' }];
    expect(() => api.updateSchema(schema as any)).not.toThrow();
  });
});

describe('useEditFormInputs — resetForm', () => {
  it('resets hasChanges to false', () => {
    const api = useEditFormInputs({ initialData: { x: 1 } });
    api.updateData({ x: 99 });
    expect(api.hasChanges.value).toBe(true);
    api.resetForm();
    expect(api.hasChanges.value).toBe(false);
  });
});

describe('useEditFormInputs — syncData', () => {
  it('syncs external data into formStore without triggering onDataChange', () => {
    const onDataChange = vi.fn();
    const api = useEditFormInputs({ initialData: { a: 1 }, onDataChange });
    onDataChange.mockClear();

    api.syncData({ a: 2, b: 3 });
    // syncData should update internal state
    expect(api.data.value.a).toBe(2);
    // Should NOT fire onDataChange (it's a sync, not a user edit)
    expect(onDataChange).not.toHaveBeenCalled();
  });
});

describe('useEditFormInputs — getInputValue / setInputValue', () => {
  it('setInputValue then getInputValue returns set value', () => {
    const api = useEditFormInputs({ initialData: { score: 0 } });
    api.setInputValue('score', 42);
    expect(api.getInputValue('score')).toBe(42);
  });

  it('getInputValue returns undefined for unknown key', () => {
    const api = useEditFormInputs({ initialData: {} });
    expect(api.getInputValue('nonexistent')).toBeUndefined();
  });
});

describe('useEditFormInputs — getInputData schema default fallback', () => {
  const makeInput = (key: string, schemaValue?: any) => ({
    getKey: () => key,
    getValue: () => schemaValue,
    schema: {}
  });

  it('returns stored value when key exists in initialData', () => {
    const api = useEditFormInputs({ initialData: { variant: 'primary' } });
    const result = api.getInputData(makeInput('variant', 'default'), 0);
    expect(result).toBe('primary');
  });

  it('falls back to schema getValue() when key absent from data', () => {
    const api = useEditFormInputs({ initialData: {} });
    const result = api.getInputData(makeInput('variant', 'secondary'), 0);
    expect(result).toBe('secondary');
  });

  it('returns undefined when key absent and no schema default', () => {
    const api = useEditFormInputs({ initialData: {} });
    const result = api.getInputData(makeInput('variant', undefined), 0);
    expect(result).toBeUndefined();
  });

  it('stored value takes precedence over schema default', () => {
    const api = useEditFormInputs({ initialData: { columns: '2' } });
    const result = api.getInputData(makeInput('columns', '3'), 0);
    expect(result).toBe('2');
  });
});
