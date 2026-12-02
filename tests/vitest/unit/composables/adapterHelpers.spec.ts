import { describe, it, expect } from 'vitest';
import { baseAdapterProps, baseAdapterEmits } from '../../../../src/composables/adapterHelpers';

describe('baseAdapterProps', () => {
  it('defines modelValue prop', () => {
    expect(baseAdapterProps.modelValue).toBeDefined();
  });

  it('defines disabled prop as Boolean', () => {
    expect(baseAdapterProps.disabled?.type).toBe(Boolean);
  });

  it('defines readonly prop as Boolean', () => {
    expect(baseAdapterProps.readonly?.type).toBe(Boolean);
  });

  it('defines errorMessage prop', () => {
    expect(baseAdapterProps.errorMessage).toBeDefined();
  });
});

describe('baseAdapterEmits', () => {
  it('includes update:modelValue', () => {
    expect(baseAdapterEmits).toContain('update:modelValue');
  });

  it('includes change', () => {
    expect(baseAdapterEmits).toContain('change');
  });
});
