/**
 * The form-state API: validate(), reset(), submit(), setErrors(), focusFirstInvalid(),
 * per-field meta {touched, dirty, valid} and the form-level disabled/readonly/busy lock.
 *
 * Pure TypeScript through useEditFormInputs (no .vue import). The component-level side (props reaching the DOM, emitted events, the instance surface) is in
 * tests/vitest/unit/components/form-state-props.spec.ts.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { nextTick, ref } from 'vue';
import { useEditFormInputs, resetGlobalEditFormInputs } from '../../../../src/composables/useEditFormInputs';

beforeEach(() => {
  resetGlobalEditFormInputs();
});

const SCHEMA = [
  { type: 'text', key: 'name', label: 'Name', validation: ['required'] },
  { type: 'text', key: 'email', label: 'Email', validation: ['required'] },
  { type: 'text', key: 'note', label: 'Note', disabled: true }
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

const inputOf = (api: any, key: string) => api.inputs.value.find((i: any) => i.getKey() === key);
/** A user edit, exactly as the template delivers it. */
const type = (api: any, key: string, value: any) => {
  const index = api.inputs.value.findIndex((i: any) => i.getKey() === key);

  api.onInput(value, inputOf(api, key), index);
};

describe('validate()', () => {
  it('marks every field touched and answers with the client errors', async () => {
    const api = await makeApi({});

    expect(api.getFieldMeta('name').touched).toBe(false);

    const result = await api.validate();

    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors).sort()).toEqual(['email', 'name']);
    expect(api.fieldMeta.value.name).toEqual({ touched: true, dirty: false, valid: false });
    expect(api.fieldMeta.value.email.touched).toBe(true);
    expect(api.fieldMeta.value.note.valid).toBe(true);
  });

  it('is valid once the required fields are filled', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    const result = await api.validate();

    expect(result).toEqual({ valid: true, errors: {} });
    expect(api.isValid.value).toBe(true);
  });
});

describe('submit()', () => {
  it('invalid: resolves false, reports onInvalid(errors), never onSubmit', async () => {
    const onSubmit = vi.fn();
    const onInvalid = vi.fn();
    const api = await makeApi({ name: 'Alice' }, { onSubmit, onInvalid });

    await expect(api.submit()).resolves.toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onInvalid).toHaveBeenCalledTimes(1);
    expect(Object.keys(onInvalid.mock.calls[0][0])).toEqual(['email']);
  });

  it('valid: resolves true and hands the data to onSubmit', async () => {
    const onSubmit = vi.fn();
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' }, { onSubmit });

    await expect(api.submit()).resolves.toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ name: 'Alice', email: 'a@b.c' });
  });

  it('a busy form refuses to submit (no validation, no onSubmit)', async () => {
    const onSubmit = vi.fn();
    const busy = ref(true);
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' }, { onSubmit, lock: () => ({ busy: busy.value }) });

    await expect(api.submit()).resolves.toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    // validate() was not run either: it would have touched every field.
    expect(api.isTouched.value).toBe(false);

    busy.value = false;
    await expect(api.submit()).resolves.toBe(true);
  });

  it('a second submit while the first is in flight is refused (no double submit)', async () => {
    const onSubmit = vi.fn();
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' }, { onSubmit });

    const results = await Promise.all([api.submit(), api.submit()]);

    expect(results.sort()).toEqual([false, true]);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe('reset()', () => {
  it('restores the baseline and clears touched, dirty, client and server errors', async () => {
    const onDataChange = vi.fn();
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' }, { onDataChange });

    type(api, 'name', 'Bob');
    api.setErrors({ email: ['Taken'] });
    await api.validate();
    expect(api.getFieldMeta('name')).toMatchObject({ touched: true, dirty: true });
    expect(api.hasChanges.value).toBe(true);

    onDataChange.mockClear();
    api.reset();

    expect(api.data.value).toMatchObject({ name: 'Alice', email: 'a@b.c' });
    expect(api.errors.value).toEqual({});
    expect(api.isTouched.value).toBe(false);
    expect(api.isDirty.value).toBe(false);
    expect(api.hasChanges.value).toBe(false);
    // A parent's v-model follows the reset.
    expect(onDataChange).toHaveBeenCalledTimes(1);
    expect(onDataChange.mock.calls[0][0]).toMatchObject({ name: 'Alice' });
  });

  it("is deep: a nested object of the baseline survives an in-place edit and a change to the caller's object", async () => {
    const initial = { name: 'Alice', email: 'a@b.c', address: { city: 'Kyiv', tags: ['a'] } };
    const api = await makeApi(initial);

    // The host mutates the object it passed in, and a field mutates the live nested value.
    initial.address.city = 'Changed by host';
    api.data.value.address.city = 'Lviv';
    api.data.value.address.tags.push('b');

    api.reset();

    expect(api.data.value.address).toEqual({ city: 'Kyiv', tags: ['a'] });

    // And the restored value is a copy: editing it again does not reach the baseline.
    api.data.value.address.city = 'Odesa';
    api.reset();
    expect(api.data.value.address.city).toBe('Kyiv');
  });

  it('reset(snapshot) loads the snapshot and makes it the new baseline', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    api.reset({ id: 7, name: 'Saved', email: 's@b.c' });
    expect(api.data.value).toMatchObject({ id: 7, name: 'Saved' });
    expect(api.isDirty.value).toBe(false);

    type(api, 'name', 'Edited');
    expect(api.getFieldMeta('name').dirty).toBe(true);

    api.reset();
    expect(api.data.value.name).toBe('Saved');
  });
});

describe('setErrors() - the server-errors channel', () => {
  it("shows a server error per field, fails validate(), and clears on the field's next edit", async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    // The whole Axios error is accepted, as before.
    api.setErrors({ response: { data: { message: 'Invalid', errors: { email: ['Taken'] } } } });

    expect(api.getFieldMeta('email').valid).toBe(false);
    expect(api.getFieldMeta('name').valid).toBe(true);
    expect((await api.validate()).valid).toBe(false);

    type(api, 'email', 'other@b.c');

    expect(api.getFieldMeta('email').valid).toBe(true);
    expect((await api.validate()).valid).toBe(true);
  });
});

describe('per-field touched / dirty', () => {
  it('a user edit dirties the field but does not touch it (touched is blur / validate); putting the value back makes it clean again', async () => {
    const api = await makeApi({ name: 'Alice', email: '' });

    type(api, 'name', 'Bob');
    expect(api.getFieldMeta('name')).toMatchObject({ touched: false, dirty: true });
    expect(api.getFieldMeta('email')).toMatchObject({ touched: false, dirty: false });
    expect(api.isTouched.value).toBe(false);
    expect(api.hasChanges.value).toBe(true);

    api.markTouched('name'); // the blur
    type(api, 'name', 'Alice');
    expect(api.getFieldMeta('name')).toMatchObject({ touched: true, dirty: false });
    expect(api.hasChanges.value).toBe(false);
  });

  it('loading another record into a pristine form clears touched; after an edit it does not', async () => {
    const api = await makeApi({});

    await api.validate();
    expect(api.isTouched.value).toBe(true);

    api.syncData({ id: 6, name: 'Next', email: 'n@b.c' });
    expect(api.isTouched.value).toBe(false);

    type(api, 'name', 'Edited');
    api.markTouched('name');
    api.syncData({ id: 6, name: 'Edited', email: 'pushed@b.c' });
    expect(api.getFieldMeta('name').touched).toBe(true);
  });

  it("empty values are one value for dirty (undefined / null / '')", async () => {
    const api = await makeApi({ name: 'Alice' });

    type(api, 'email', '');
    expect(api.getFieldMeta('email').dirty).toBe(false);
  });

  it('markTouched() touches without dirtying (blur)', async () => {
    const api = await makeApi({ name: 'Alice' });

    api.markTouched('email');
    expect(api.getFieldMeta('email')).toMatchObject({ touched: true, dirty: false });
  });

  it('a record the parent loads into a pristine form is the baseline; after an edit it is a change', async () => {
    const api = await makeApi({});

    api.syncData({ id: 5, name: 'Loaded', email: 'l@b.c' });
    expect(api.isDirty.value).toBe(false);

    type(api, 'name', 'Edited');
    api.syncData({ id: 5, name: 'Edited', email: 'pushed@b.c' });
    expect(api.getFieldMeta('email').dirty).toBe(true);
  });
});

describe('reset() and pending validation', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reset() cancels the debounced validation a keystroke scheduled', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    vi.useFakeTimers();
    type(api, 'name', 'B');
    expect(vi.getTimerCount()).toBe(1);

    api.reset();

    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('server errors: unmatched keys', () => {
  it('a key no field renders is shown form-level, is not an error of a field, and does not block the form', async () => {
    const onSubmit = vi.fn();
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' }, { onSubmit });

    api.setErrors({
      response: { status: 422, data: { message: 'Invalid', errors: { 'rows.1.cell': ['The cell is invalid.'] } } }
    });

    expect(api.unassignedErrors.value).toEqual({ 'rows.1.cell': ['The cell is invalid.'] });
    expect(api.unassignedMessages.value).toEqual(['The cell is invalid.']);
    expect(api.errors.value).toEqual({});
    expect(api.isValid.value).toBe(true);
    expect((await api.validate()).valid).toBe(true);

    await expect(api.submit()).resolves.toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    // A submit starts clean: the previous attempt's server errors are stale.
    expect(api.unassignedErrors.value).toEqual({});
  });

  it('is replaced by the next setErrors(), cleared by clearErrors() and reset(); a matched key is not unassigned', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    api.setErrors({ ghost: ['Nobody home'], email: ['Taken'] });
    expect(Object.keys(api.unassignedErrors.value)).toEqual(['ghost']);
    expect(api.errors.value).toEqual({ email: ['Taken'] });

    api.setErrors({ other: ['Second'] });
    expect(Object.keys(api.unassignedErrors.value)).toEqual(['other']);

    api.clearErrors();
    expect(api.unassignedErrors.value).toEqual({});

    api.setErrors({ ghost: ['Again'] });
    api.reset();
    expect(api.unassignedErrors.value).toEqual({});
  });

  it('a submit() after a 422 on a field clears it and resends (the server decides again)', async () => {
    const onSubmit = vi.fn();
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' }, { onSubmit });

    api.setErrors({ email: ['Taken'] });
    expect(api.isValid.value).toBe(false);

    await expect(api.submit()).resolves.toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(api.errors.value).toEqual({});
  });

  it("a key of a nested form's field is matched, not unassigned", async () => {
    const parent = await makeApi({ name: 'Alice', email: 'a@b.c' });
    const child = useEditFormInputs({ initialData: {}, initialSchema: [] });

    await child.updateSchema([{ type: 'text', key: 'city', label: 'City' }] as any);
    parent.registerChild(child.asChild());
    parent.setErrors({ city: ['Unknown city'], ghost: ['x'] });

    expect(Object.keys(parent.unassignedErrors.value)).toEqual(['ghost']);
  });
});

describe('setErrors() - only a validation error shape is accepted', () => {
  // The shape of axios 1.x's AxiosError (an Error with own enumerable name/code/config/response),
  // built here: the library has no axios dependency.
  const axiosError = (status: number, data: any) => {
    const error: any = new Error(`Request failed with status code ${status}`);

    error.name = 'AxiosError';
    error.code = status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST';
    error.isAxiosError = true;
    error.config = { url: '/api/records', method: 'post', headers: { Accept: 'application/json' } };
    error.request = {};
    error.response = { status, statusText: 'Error', headers: {}, config: error.config, data };

    return error;
  };

  it('a 500 / 401 / network AxiosError leaves the fields clean (no "AxiosError" under `name`)', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    for (const error of [
      axiosError(500, { message: 'Server Error' }),
      axiosError(401, { message: 'Unauthenticated.' }),
      axiosError(500, '<html>Bad gateway</html>'),
      // a network error: no response at all
      Object.assign(new Error('Network Error'), { name: 'AxiosError', code: 'ERR_NETWORK', config: {}, request: {} })
    ]) {
      expect(api.setErrors(error)).toBe(false);
      expect(api.errors.value).toEqual({});
      expect(api.unassignedErrors.value).toEqual({});
      expect(api.isValid.value).toBe(true);
    }

    // Plain-object spellings of the same: a response, an error body, a bare Error.
    for (const e of [
      { status: 500, statusText: 'x', data: { message: 'Server Error' } },
      { message: 'Server Error' },
      new Error('boom')
    ]) {
      expect(api.setErrors(e)).toBe(false);
      expect(api.errors.value).toEqual({});
    }
  });

  it('an unrecognised error leaves the errors already held alone', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });

    api.setErrors({ email: ['Taken'] });
    api.setErrors(axiosError(500, { message: 'Server Error' }));

    expect(api.errors.value).toEqual({ email: ['Taken'] });
  });

  it('still accepts a 422 AxiosError, a response, a Laravel body, a plain map and the map as 2nd argument', async () => {
    const api = await makeApi({ name: 'Alice', email: 'a@b.c' });
    const body = { message: 'The given data was invalid.', errors: { email: ['Taken'] } };

    for (const e of [
      axiosError(422, body),
      { status: 422, data: body },
      body,
      { email: ['Taken'] },
      { email: 'Taken' }
    ]) {
      api.clearErrors();
      expect(api.setErrors(e)).toBe(true);
      expect(api.errors.value).toEqual({ email: ['Taken'] });
    }

    api.clearErrors();
    expect(api.setErrors(new Error('ignored'), { email: ['Second arg'] })).toBe(true);
    expect(api.errors.value).toEqual({ email: ['Second arg'] });

    expect(api.setErrors({})).toBe(true);
    expect(api.errors.value).toEqual({});
  });
});

describe('focusFirstInvalid()', () => {
  let root: HTMLElement;

  /** The markup EditFormInputs renders for a field: control id + `<id>-error` feedback. */
  const field = (key: string, error: string | null, hidden = false) => `
    <div class="form-input-wrapper"${hidden ? ' style="display: none;"' : ''}>
      <div>
        <input id="input_${key}" name="${key}">
        ${error ? `<div id="input_${key}-error" class="invalid-feedback">${error}</div>` : ''}
      </div>
    </div>`;

  beforeEach(() => {
    root = document.createElement('div');
    document.body.appendChild(root);
  });

  afterEach(() => {
    root.remove();
  });

  it('focuses the first field showing an error, in document order, skipping hidden fields', async () => {
    const api = await makeApi({});

    root.innerHTML = field('hiddenOne', 'Required', true) + field('name', null) + field('email', 'Required');

    await expect(api.focusFirstInvalid(root)).resolves.toBe(true);
    expect(document.activeElement && document.activeElement.id).toBe('input_email');
  });

  it('answers false when nothing shows an error', async () => {
    const api = await makeApi({});

    root.innerHTML = field('name', null);

    await expect(api.focusFirstInvalid(root)).resolves.toBe(false);
  });

  it('an invalid submit() focuses the first invalid field of the form root', async () => {
    const api = await makeApi({ name: 'Alice' }, { getRootElement: () => root });

    root.innerHTML = field('name', null) + field('email', 'Required');

    await expect(api.submit()).resolves.toBe(false);
    expect(document.activeElement && document.activeElement.id).toBe('input_email');
  });
});

describe('form-level disabled / readonly / busy', () => {
  it('disabled and busy disable every field; readonly makes them readonly; off keeps the schema flag', async () => {
    const lock = ref({ disabled: false, readonly: false, busy: false });
    const api = await makeApi({}, { lock: () => lock.value });

    expect(api.getInputProps(inputOf(api, 'name')).disabled).toBeUndefined();
    // A field's own schema flag stays when the form flag is off.
    expect(api.getInputProps(inputOf(api, 'note')).disabled).toBe(true);

    lock.value = { disabled: true, readonly: false, busy: false };
    expect(api.getInputProps(inputOf(api, 'name')).disabled).toBe(true);

    lock.value = { disabled: false, readonly: false, busy: true };
    expect(api.getInputProps(inputOf(api, 'name')).disabled).toBe(true);
    expect(api.formLock.value.busy).toBe(true);

    lock.value = { disabled: false, readonly: true, busy: false };
    expect(api.getInputProps(inputOf(api, 'name')).readonly).toBe(true);
    expect(api.getInputProps(inputOf(api, 'name')).disabled).toBeUndefined();
  });

  it('readonly disables the controls that have no readonly state (select, checkbox, switch)', async () => {
    const api = useEditFormInputs({ initialData: {}, initialSchema: [], lock: () => ({ readonly: true }) });

    await api.updateSchema([
      { type: 'text', key: 'name', label: 'Name' },
      { type: 'select', key: 'kind', label: 'Kind', items: [{ value: 'a', text: 'A' }] },
      { type: 'checkbox', key: 'ok', label: 'OK' },
      { type: 'switch', key: 'on', label: 'On' }
    ] as any);

    expect(api.getInputProps(inputOf(api, 'name'))).toMatchObject({ readonly: true });
    expect(api.getInputProps(inputOf(api, 'name')).disabled).toBeUndefined();

    for (const key of ['kind', 'ok', 'on']) {
      expect(api.getInputProps(inputOf(api, key))).toMatchObject({ readonly: true, disabled: true });
    }
  });

  it('a locked form drops user edits, from fields and from structures', async () => {
    for (const flag of ['disabled', 'readonly', 'busy']) {
      const api = await makeApi({ name: 'Alice' }, { lock: () => ({ [flag]: true }) });

      type(api, 'name', 'Mallory');
      api.onInputBase({ name: 'Mallory', email: 'm@x.y' });

      expect(api.data.value.name).toBe('Alice');
      expect(api.data.value.email).toBeUndefined();
      expect(api.isDirty.value).toBe(false);
    }
  });
});

describe('nested forms (structures) register with their parent', () => {
  async function nestedPair() {
    const parent = await makeApi({ name: 'Alice', email: 'a@b.c' });
    const child = useEditFormInputs({
      initialData: {},
      initialSchema: [],
      validation: { enabled: true, validateOnChange: true, debounceDelay: 300 }
    });

    await child.updateSchema([{ type: 'text', key: 'city', label: 'City', validation: ['required'] }] as any);

    const hidden = ref(false);
    const unregister = parent.registerChild(child.asChild(() => hidden.value));

    return { parent, child, hidden, unregister };
  }

  it('validate() covers the nested fields; a hidden nested form is skipped', async () => {
    const { parent, hidden, unregister } = await nestedPair();

    const result = await parent.validate();

    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors)).toEqual(['city']);
    expect(parent.getFieldMeta('city')).toMatchObject({ touched: true, valid: false });

    hidden.value = true;
    expect((await parent.validate()).valid).toBe(true);

    hidden.value = false;
    unregister();
    expect((await parent.validate()).valid).toBe(true);
  });

  it('the root isValid is false while a visible nested form has an error', async () => {
    const { parent, child, hidden } = await nestedPair();

    expect(parent.isValid.value).toBe(true);
    await child.validate();
    expect(parent.isValid.value).toBe(false);

    hidden.value = true;
    expect(parent.isValid.value).toBe(true);
  });

  it('setErrors() on the parent reaches the nested field; reset() clears the nested form too', async () => {
    const { parent, child } = await nestedPair();

    parent.setErrors({ city: ['Unknown city'], name: ['Taken'] });
    await nextTick();

    expect(child.errors.value).toEqual({ city: ['Unknown city'] });
    expect(child.getFieldMeta('city').valid).toBe(false);

    parent.reset();
    await nextTick();

    expect(child.errors.value).toEqual({});
    expect(parent.errors.value).toEqual({});
  });
});
