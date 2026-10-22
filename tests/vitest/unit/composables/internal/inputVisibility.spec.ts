import { describe, it, expect } from 'vitest';
import { isVisible } from '../../../../../src/composables/internal/inputVisibility';

function makeInput(visibleOpt: any, hasCondition = false) {
  return {
    getOption: (k: string) => (k === 'visible' ? visibleOpt : undefined),
    hasCondition: () => hasCondition
  };
}

function makeCtx(data: Record<string, any>) {
  return {
    getData: () => data,
    getInputValue: (k: string) => data[k]
  };
}

describe('isVisible — module-level', () => {
  it('returns false for null input', () => {
    expect(isVisible(null, makeCtx({}))).toBe(false);
  });

  it('returns true when no visible option and no condition', () => {
    expect(isVisible(makeInput(undefined), makeCtx({}))).toBe(true);
  });

  it('evaluates primitive equals shortcut (legacy)', () => {
    expect(isVisible(makeInput({ role: 'admin' }), makeCtx({ role: 'admin' }))).toBe(true);
    expect(isVisible(makeInput({ role: 'admin' }), makeCtx({ role: 'user' }))).toBe(false);
  });

  it('evaluates operator rules', () => {
    expect(isVisible(
      makeInput({ age: { value: 18, operator: 'greater_than' } }),
      makeCtx({ age: 21 })
    )).toBe(true);
    expect(isVisible(
      makeInput({ age: { value: 18, operator: 'greater_than' } }),
      makeCtx({ age: 10 })
    )).toBe(false);
  });

  it('OR across array of rules', () => {
    expect(isVisible(
      makeInput({ role: ['admin', 'editor'] }),
      makeCtx({ role: 'editor' })
    )).toBe(true);
  });

  it('AND across fields', () => {
    expect(isVisible(
      makeInput({ role: 'admin', active: true }),
      makeCtx({ role: 'admin', active: false })
    )).toBe(false);
  });

  it('supports string expression DSL', () => {
    expect(isVisible(
      makeInput('role === "admin" && age > 18'),
      makeCtx({ role: 'admin', age: 21 })
    )).toBe(true);
  });

  it('legacy quirk: undefined field with rule=false counts as match', () => {
    expect(isVisible(makeInput({ flag: false }), makeCtx({}))).toBe(true);
  });

  it('not_empty operator works on undefined fields', () => {
    expect(isVisible(
      makeInput({ tags: { operator: 'not_empty' } }),
      makeCtx({})
    )).toBe(false);
    expect(isVisible(
      makeInput({ tags: { operator: 'not_empty' } }),
      makeCtx({ tags: ['x'] })
    )).toBe(true);
  });
});
