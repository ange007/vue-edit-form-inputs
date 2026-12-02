/**
 * Tests for isVisible — conditional visibility via `visible` option.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

beforeEach(() => {
  resetGlobalEditFormInputs();
});

function makeApi(initialData: Record<string, any>) {
  return useEditFormInputs({ initialData, initialSchema: [] });
}

function makeInput(visible: any) {
  return {
    getOption: (k: string) => (k === 'visible' ? visible : undefined),
    hasCondition: () => false
  };
}

describe('isVisible — legacy format (primitive = equals)', () => {
  it('shows when target field equals expected value', () => {
    const api = makeApi({ role: 'admin' });
    expect(api.isVisible(makeInput({ role: 'admin' }))).toBe(true);
  });

  it('hides when target field does not match', () => {
    const api = makeApi({ role: 'user' });
    expect(api.isVisible(makeInput({ role: 'admin' }))).toBe(false);
  });

  it('treats undefined field with rule=false as visible (legacy quirk)', () => {
    const api = makeApi({});
    expect(api.isVisible(makeInput({ flag: false }))).toBe(true);
  });
});

describe('isVisible — operator format', () => {
  it('greater_than', () => {
    const api = makeApi({ age: 21 });
    expect(api.isVisible(makeInput({ age: { value: 18, operator: 'greater_than' } }))).toBe(true);
    expect(api.isVisible(makeInput({ age: { value: 25, operator: 'greater_than' } }))).toBe(false);
  });

  it('not_equals', () => {
    const api = makeApi({ status: 'active' });
    expect(api.isVisible(makeInput({ status: { value: 'banned', operator: 'not_equals' } }))).toBe(true);
  });

  it('contains on array', () => {
    const api = makeApi({ tags: ['vue', 'ts'] });
    expect(api.isVisible(makeInput({ tags: { value: 'vue', operator: 'contains' } }))).toBe(true);
    expect(api.isVisible(makeInput({ tags: { value: 'php', operator: 'contains' } }))).toBe(false);
  });

  it('not_empty on array works', () => {
    const a1 = makeApi({ tags: ['x'] });
    expect(a1.isVisible(makeInput({ tags: { operator: 'not_empty' } }))).toBe(true);
    const a2 = makeApi({ tags: [] });
    expect(a2.isVisible(makeInput({ tags: { operator: 'not_empty' } }))).toBe(false);
  });
});

describe('isVisible — array of rules (OR)', () => {
  it('any rule matches → visible', () => {
    const api = makeApi({ role: 'editor' });
    expect(api.isVisible(makeInput({ role: ['admin', 'editor'] }))).toBe(true);
  });

  it('no rule matches → hidden', () => {
    const api = makeApi({ role: 'user' });
    expect(api.isVisible(makeInput({ role: ['admin', 'editor'] }))).toBe(false);
  });

  it('mixed legacy + operator rules in array', () => {
    const api = makeApi({ count: 100 });
    expect(
      api.isVisible(
        makeInput({
          count: [5, { value: 50, operator: 'greater_than' }]
        })
      )
    ).toBe(true);
  });
});

describe('isVisible — multiple fields (AND)', () => {
  it('all fields must match', () => {
    const api = makeApi({ role: 'admin', active: true });
    expect(api.isVisible(makeInput({ role: 'admin', active: true }))).toBe(true);
  });

  it('one field mismatch → hidden', () => {
    const api = makeApi({ role: 'admin', active: false });
    expect(api.isVisible(makeInput({ role: 'admin', active: true }))).toBe(false);
  });

  it('mixed legacy + operator across fields', () => {
    const api = makeApi({ role: 'admin', age: 30 });
    expect(
      api.isVisible(
        makeInput({
          role: 'admin',
          age: { value: 25, operator: 'greater_than' }
        })
      )
    ).toBe(true);
  });
});

describe('isVisible — expression format (Phase 10A)', () => {
  it('evaluates string expression — equals', () => {
    const api = makeApi({ role: 'admin' });
    expect(api.isVisible(makeInput('role === "admin"'))).toBe(true);
    expect(api.isVisible(makeInput('role === "user"'))).toBe(false);
  });

  it('evaluates AND/OR logic', () => {
    const api = makeApi({ role: 'admin', age: 21 });
    expect(api.isVisible(makeInput('role === "admin" && age > 18'))).toBe(true);
    expect(api.isVisible(makeInput('role === "user" || age > 18'))).toBe(true);
    expect(api.isVisible(makeInput('role === "user" && age > 18'))).toBe(false);
  });

  it('evaluates contains() function on array', () => {
    const api = makeApi({ tags: ['vue', 'ts'] });
    expect(api.isVisible(makeInput('contains(tags, "vue")'))).toBe(true);
    expect(api.isVisible(makeInput('contains(tags, "php")'))).toBe(false);
  });

  it('evaluates notEmpty() function', () => {
    expect(makeApi({ tags: ['x'] }).isVisible(makeInput('notEmpty(tags)'))).toBe(true);
    expect(makeApi({ tags: [] }).isVisible(makeInput('notEmpty(tags)'))).toBe(false);
  });

  it('returns false for malformed expression (graceful)', () => {
    const api = makeApi({});
    expect(api.isVisible(makeInput('role ==='))).toBe(false);
  });

  it('object format still works (backward compat)', () => {
    const api = makeApi({ role: 'admin' });
    expect(api.isVisible(makeInput({ role: 'admin' }))).toBe(true);
    expect(api.isVisible(makeInput({ role: { value: 'admin', operator: 'equals' } }))).toBe(true);
  });
});

describe('isVisible — fallback', () => {
  it('returns true when no visible option', () => {
    const api = makeApi({});
    expect(api.isVisible({ getOption: () => undefined, hasCondition: () => false })).toBe(true);
  });

  it('returns false when input is null/undefined', () => {
    const api = makeApi({});
    expect(api.isVisible(null)).toBe(false);
    expect(api.isVisible(undefined)).toBe(false);
  });
});
