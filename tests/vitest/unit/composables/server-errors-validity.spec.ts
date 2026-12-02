/**
 * Server (422) errors vs. client-validation errors, and what validateInputs()
 * answers while a server error is held.
 *
 * Two behaviours are pinned here:
 * 1. While a server error is held, `await validateInputs()` returns
 *    `valid: false` with the server error merged into `errors`, and
 *    `onValidationChange` receives the same — so it agrees with `isValid`,
 *    which counts the merged map all along.
 * 2. Clearing server errors (clearErrors, a field edit, an empty `errors`
 *    prop) never touches client-validation errors.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

beforeEach(() => {
  resetGlobalEditFormInputs();
});

const SCHEMA = [
  { type: 'text', key: 'name', label: 'Name', validation: ['required'] },
  { type: 'text', key: 'email', label: 'Email', validation: ['required'] }
];

async function makeApi(initialData: Record<string, any> = {}, extra: Record<string, any> = {}) {
  const api = useEditFormInputs({
    initialData,
    initialSchema: [],
    validation: { enabled: true, validateOnChange: true, debounceDelay: 300 },
    ...extra
  });
  await api.updateSchema(SCHEMA as any);
  return api;
}

describe('validateInputs while a server error is held (item 1)', () => {
  it('returns valid:false with the held server error, matching isValid and onValidationChange', async () => {
    const onValidationChange = vi.fn();
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' }, { onValidationChange });

    // No client errors, no server errors yet: everything agrees on valid.
    api.setErrors({ email: ['Taken'] });
    expect(api.isValid.value).toBe(false); // the server error is counted

    const result = await api.validateInputs();

    // Red on base: validateInputs() only knew the client engine -> valid: true.
    expect(result.valid).toBe(false);
    expect(result.errors.email).toEqual(['Taken']);
    expect(api.isValid.value).toBe(false);

    // onValidationChange must receive the same merged picture.
    expect(onValidationChange).toHaveBeenCalledTimes(1);
    expect(onValidationChange).toHaveBeenCalledWith(false, { email: ['Taken'] });

    // The server message also wins in the merged public errors (it is the
    // newer truth for a key present in both channels).
    expect(api.errors.value.email).toEqual(['Taken']);
  });

  it('the server message wins over a client error on the same key', async () => {
    const onValidationChange = vi.fn();
    const api = await makeApi({ name: 'Alice', email: '' }, { onValidationChange });

    api.setErrors({ email: ['Taken'] });
    const result = await api.validateInputs();

    // email fails `required` AND carries the server message: the server
    // message must be what is reported, as the merged `errors` already does.
    expect(result.valid).toBe(false);
    expect(result.errors.email).toEqual(['Taken']);
    expect(result.errors.name).toBeUndefined();
    expect(onValidationChange).toHaveBeenCalledWith(false, { email: ['Taken'] });
  });

  it('validation disabled keeps answering valid:true without running the engine', async () => {
    const onValidationChange = vi.fn();
    const api = await makeApi(
      { name: 'Alice', email: 'a@b.c' },
      { onValidationChange, validation: { enabled: false } }
    );

    api.setErrors({ email: ['Taken'] });
    const result = await api.validateInputs();

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
    expect(onValidationChange).not.toHaveBeenCalled();
    // The held server error still drives isValid: this is the merged view.
    expect(api.isValid.value).toBe(false);
    expect(api.errors.value.email).toEqual(['Taken']);
  });
});

describe('clearing server errors never touches client errors (item 2)', () => {
  it('clearErrors() drops the server error and leaves the client error in place', async () => {
    const api = await makeApi({ name: 'Alice', email: '' });

    // `email` fails `required`: the client error is stored client-side.
    await api.validateInputs();
    expect(api.errors.value.email).toBeDefined();
    expect(api.isValid.value).toBe(false);

    // An extra server error on a client-valid field.
    api.setErrors({ name: ['Too short'] });
    expect(api.errors.value.name).toEqual(['Too short']);
    expect(api.errors.value.email).toBeDefined();

    api.clearErrors();

    // Only the server-owned key is gone; the client error survives until the
    // next client validation replaces it.
    expect(api.errors.value.name).toBeUndefined();
    expect(api.errors.value.email).toBeDefined();
    expect(api.isValid.value).toBe(false);
  });

  it('editing a field drops only that field\u2019s server message', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    await api.validateInputs(); // store starts clean
    api.setErrors({ email: ['Taken'], name: ['Too short'] });
    expect(api.errors.value.email).toEqual(['Taken']);
    expect(api.errors.value.name).toEqual(['Too short']);

    api.updateInputData('email', 'other@b.c');

    expect(api.errors.value.email).toBeUndefined();
    // The untouched field keeps its server message.
    expect(api.errors.value.name).toEqual(['Too short']);
  });

  it('an empty `errors` prop (clearExternalErrors) leaves client errors in place', async () => {
    const api = await makeApi({ name: 'Alice', email: '' });

    await api.validateInputs(); // client `email` error stored
    api.setErrors({ name: ['Too short'] });

    // What EditFormInputs.vue does when its `errors` prop becomes empty:
    // clearExternalErrors(), not a wipe of the merged view.
    api.clearExternalErrors();

    expect(api.errors.value.name).toBeUndefined();
    expect(api.errors.value.email).toBeDefined();
    expect(api.isValid.value).toBe(false);
  });
});
