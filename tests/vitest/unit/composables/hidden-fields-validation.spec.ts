/**
 * Hidden fields must not be validated.
 *
 * The canonical visibility check lives in the same module the validation
 * controller uses (src/utils/form/inputVisibility.ts).
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { isVisible } from '../../../../src/utils/form/inputVisibility';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

beforeEach(() => {
  resetGlobalEditFormInputs();
});

function makeCtx(data: Record<string, any>) {
  return {
    getData: () => data,
    getInputValue: (key: string) => data[key]
  };
}

function makeInput(visible: any) {
  return {
    getOption: (k: string) => (k === 'visible' ? visible : undefined),
    hasCondition: () => false
  };
}

async function makeApi(initialData: Record<string, any>, schema: any[] = []) {
  const api = useEditFormInputs({ initialData, initialSchema: [] });
  if (schema.length > 0) {
    await api.updateSchema(schema as any);
  }
  return api;
}

describe('isVisible — unit behaviour used by the validator filter', () => {
  it('is a plain function and needs only data + input', () => {
    expect(typeof isVisible).toBe('function');
    expect(isVisible({ getOption: () => undefined, hasCondition: () => false }, makeCtx({}))).toBe(true);
  });

  it('false-y input is never visible', () => {
    expect(isVisible(null as any, makeCtx({}))).toBe(false);
  });

  it('object rule form is honoured', () => {
    expect(isVisible(makeInput({ role: 'admin' }), makeCtx({ role: 'admin' }))).toBe(true);
    expect(isVisible(makeInput({ role: 'admin' }), makeCtx({ role: 'user' }))).toBe(false);
  });

  it('expression form is honoured', () => {
    expect(isVisible(makeInput('amount > 10'), makeCtx({ amount: 20 }))).toBe(true);
    expect(isVisible(makeInput('amount > 10'), makeCtx({ amount: 5 }))).toBe(false);
  });

  it('reflects current data, so visibility is reactive to form state', () => {
    const data: Record<string, any> = { role: 'user' };
    const input = makeInput({ role: 'admin' });
    expect(isVisible(input, makeCtx(data))).toBe(false);
    data.role = 'admin';
    expect(isVisible(input, makeCtx(data))).toBe(true);
  });
});

describe('validateInputs — hidden inputs are skipped', () => {
  it('a hidden required field yields no error and does not block isValid', async () => {
    const api = await makeApi({ role: 'user' }, [
      { type: 'text', key: 'name', label: 'Name', validation: ['required'] },
      { type: 'text', key: 'adminNote', label: 'Admin note', visible: { role: 'admin' }, validation: ['required'] }
    ]);

    const result = await api.validateInputs();

    expect(result.errors.adminNote).toBeUndefined();
    expect(api.errors.value.adminNote).toBeUndefined();
    expect(result.valid).toBe(false); // `name` is visible and empty — still enforced
    expect(api.isValid.value).toBe(false);

    // Once the visible field is filled, the hidden one no longer blocks validity.
    api.updateData({ name: 'Alice' });
    const second = await api.validateInputs();

    expect(second.valid).toBe(true);
    expect(api.isValid.value).toBe(true);
    expect(second.errors.adminNote).toBeUndefined();
  });

  it('a visible required field still fails normally', async () => {
    const api = await makeApi({}, [{ type: 'text', key: 'name', label: 'Name', validation: ['required'] }]);

    const result = await api.validateInputs();

    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
    expect(result.errors.name.length).toBeGreaterThan(0);
    expect(api.isValid.value).toBe(false);
  });

  it('hidden field stops being validated when its condition becomes true', async () => {
    const api = await makeApi({ role: 'user' }, [
      { type: 'text', key: 'note', label: 'Note', visible: { role: 'admin' }, validation: ['required'] }
    ]);

    expect((await api.validateInputs()).valid).toBe(true);

    // Condition satisfied -> the field is now visible and its required rule applies.
    api.updateData({ role: 'admin' });
    const result = await api.validateInputs();

    expect(result.valid).toBe(false);
    expect(result.errors.note).toBeDefined();
  });

  it('visible inputs do not interfere: hidden extra rules are dropped from the payload', async () => {
    const api = await makeApi({ age: 30 }, [
      { type: 'number', key: 'age', label: 'Age', validation: ['min:5'] },
      {
        type: 'text',
        key: 'childField',
        label: 'Child',
        visible: { age: { value: 18, operator: 'less_than' } },
        validation: ['required']
      }
    ]);

    const result = await api.validateInputs();

    expect(result.valid).toBe(true);
    expect(result.errors.childField).toBeUndefined();
  });

  it('errors of a field that became hidden are cleared on re-validation', async () => {
    const api = await makeApi({ role: 'admin', note: '' }, [
      { type: 'text', key: 'note', label: 'Note', visible: { role: 'admin' }, validation: ['required'] }
    ]);

    const first = await api.validateInputs();
    expect(first.errors.note).toBeDefined();

    api.updateData({ role: 'user' });
    const second = await api.validateInputs();

    expect(second.errors.note).toBeUndefined();
    expect(api.errors.value.note).toBeUndefined();
    expect(second.valid).toBe(true);
  });
});
