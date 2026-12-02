// @vitest-environment jsdom
/**
 * GAP-4 (U7): setErrors() reads the server's validation errors through an `errorAdapter`. Laravel is the
 * default; JSON:API, RFC 7807/9457 problem details and zod/Standard Schema issues are built in and exported.
 * A key no field renders goes to the form-level (unassigned) errors.
 */
import { mount } from '@vue/test-utils';
import { describe, it, expect, afterEach, vi } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import { laravelErrors, jsonApiErrors, problemDetailsErrors, issuesErrors } from '../../../../src/utils/serverErrors';

let mounted: any[] = [];

afterEach(() => {
  mounted.forEach(w => w.unmount());
  mounted = [];
});

async function settle(wrapper: any) {
  for (let i = 0; i < 4; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(r => setTimeout(r, 5));
  }
}

const SCHEMA: any[] = [
  { type: 'text', key: 'email', label: 'Email' },
  { type: 'text', key: 'name', label: 'Name' }
];

async function mountForm(props: Record<string, any> = {}) {
  const wrapper: any = mount(EditFormInputs as any, {
    props: { schema: SCHEMA, modelValue: { email: 'a@b.c', name: 'n' }, options: { isFlatten: true }, ...props },
    attachTo: document.body
  });

  mounted.push(wrapper);
  await settle(wrapper);

  return wrapper;
}

const feedback = (wrapper: any) => wrapper.findAll('.form-input-wrapper .efi-feedback').map((n: any) => n.text());

const JSON_API = {
  errors: [
    { status: '422', source: { pointer: '/data/attributes/email' }, title: 'Invalid', detail: 'Taken' },
    { status: '422', source: { pointer: '/data/attributes/address/city' }, detail: 'Unknown city' },
    { status: '500', title: 'Something else' }
  ]
};
const PROBLEM = {
  type: 'https://example.com/validation',
  title: 'Your request is not valid.',
  status: 422,
  'invalid-params': [
    { name: 'email', reason: 'Taken' },
    { name: 'address.city', reason: 'Unknown city' }
  ]
};
const ZOD = {
  issues: [
    { code: 'custom', path: ['email'], message: 'Taken' },
    { code: 'custom', path: ['address', 'rows', 1, 'city'], message: 'Unknown city' }
  ]
};

describe('built-in adapters (pure)', () => {
  it('laravelErrors: body, response, axios error, plain map; not a validation error -> null', () => {
    const errors = { email: ['Taken'] };

    expect(laravelErrors({ message: 'x', errors })).toEqual(errors);
    expect(laravelErrors({ data: { errors } })).toEqual(errors);
    expect(laravelErrors({ response: { data: { errors } } })).toEqual(errors);
    expect(laravelErrors(errors)).toEqual(errors);
    expect(laravelErrors(new Error('boom'))).toBeNull();
    expect(laravelErrors({ message: 'Server Error' })).toBeNull();
    expect(laravelErrors(null)).toBeNull();
  });

  it('jsonApiErrors: pointer -> dotted path, detail then title; no pointer -> form level ("")', () => {
    expect(jsonApiErrors(JSON_API)).toEqual({
      email: ['Taken'],
      'address.city': ['Unknown city'],
      '': ['Something else']
    });
    expect(jsonApiErrors({ response: { data: JSON_API } })).toEqual(jsonApiErrors(JSON_API));
    expect(jsonApiErrors({ errors: [{ source: { pointer: '/data/attributes/tags/0/name' }, detail: 'Bad' }] })).toEqual(
      { 'tags.0.name': ['Bad'] }
    );
    expect(jsonApiErrors({ errors: [{ source: { pointer: '/a~1b/c~0d' }, detail: 'Esc' }] })).toEqual({
      'a/b.c~d': ['Esc']
    });
    expect(jsonApiErrors({ errors: { email: ['Laravel'] } })).toBeNull();
    expect(jsonApiErrors({ message: 'x' })).toBeNull();
  });

  it('problemDetailsErrors: invalid-params, errors map and errors array; a problem without field errors -> null', () => {
    expect(problemDetailsErrors(PROBLEM)).toEqual({ email: ['Taken'], 'address.city': ['Unknown city'] });
    expect(problemDetailsErrors({ data: PROBLEM })).toEqual(problemDetailsErrors(PROBLEM));
    expect(
      problemDetailsErrors({ title: 'x', status: 422, errors: { Email: ['Taken'], 'Items[0].Name': ['Req'] } })
    ).toEqual({ Email: ['Taken'], 'Items.0.Name': ['Req'] });
    expect(
      problemDetailsErrors({
        title: 'x',
        status: 422,
        errors: [{ pointer: '/address/city', detail: 'Unknown city' }, { detail: 'General' }]
      })
    ).toEqual({ 'address.city': ['Unknown city'], '': ['General'] });
    expect(problemDetailsErrors({ title: 'Server Error', status: 500, detail: 'boom' })).toBeNull();
    expect(
      problemDetailsErrors({ errors: [{ source: { pointer: '/data/attributes/x' }, detail: 'JSON:API' }] })
    ).not.toEqual({ x: ['JSON:API'] });
  });

  it('issuesErrors: zod/Standard Schema issues, ZodError-like, safeParse result; path -> dotted', () => {
    expect(issuesErrors(ZOD)).toEqual({ email: ['Taken'], 'address.rows.1.city': ['Unknown city'] });
    expect(issuesErrors({ success: false, error: ZOD })).toEqual(issuesErrors(ZOD));
    expect(issuesErrors({ response: { data: ZOD } })).toEqual(issuesErrors(ZOD));
    expect(issuesErrors(ZOD.issues)).toEqual(issuesErrors(ZOD));
    expect(
      issuesErrors({
        issues: [
          { message: 'Root', path: [] },
          { message: 'Obj', path: [{ key: 'a' }, { key: 'b' }] }
        ]
      })
    ).toEqual({ '': ['Root'], 'a.b': ['Obj'] });
    expect(issuesErrors({ message: 'x' })).toBeNull();
  });

  it('the adapters are exported from the package root', async () => {
    // As a bundler imports the root: without the test setup's window.Vue, which would trigger the browser auto-install.
    vi.stubGlobal('Vue', undefined);

    const root = await import('../../../../src/index');

    vi.unstubAllGlobals();
    expect(root.laravelErrors).toBe(laravelErrors);
    expect(root.jsonApiErrors).toBe(jsonApiErrors);
    expect(root.problemDetailsErrors).toBe(problemDetailsErrors);
    expect(root.issuesErrors).toBe(issuesErrors);
  });
});

describe('setErrors with an errorAdapter (U7)', () => {
  it('default (Laravel) is unchanged; a JSON:API body is not a validation error there', async () => {
    const wrapper = await mountForm();

    expect(wrapper.vm.setErrors({ errors: { email: ['Taken'] } })).toBe(true);
    await settle(wrapper);
    expect(feedback(wrapper)).toEqual(['Taken']);

    wrapper.vm.clearErrors();
    expect(wrapper.vm.setErrors(JSON_API)).toBe(false);
    expect(wrapper.vm.errors).toEqual({});
  });

  it('errorAdapter: jsonApiErrors shows "Taken" under the field; the unmatched path is a form-level message', async () => {
    const wrapper = await mountForm({ errorAdapter: jsonApiErrors });

    expect(wrapper.vm.setErrors({ response: { status: 422, data: JSON_API } })).toBe(true);
    await settle(wrapper);

    expect(feedback(wrapper)).toEqual(['Taken']);
    expect(wrapper.vm.errors).toEqual({ email: ['Taken'] });
    expect(wrapper.vm.unassignedErrors).toEqual({ 'address.city': ['Unknown city'], '': ['Something else'] });
    expect(wrapper.vm.unassignedMessages).toEqual(['Unknown city', 'Something else']);
    expect(wrapper.find('.efi-form-errors').text()).toContain('Unknown city');
    expect(wrapper.vm.isValid).toBe(false);
  });

  it("app.provide('efiErrorAdapter', ...) sets the adapter app-wide; the prop still wins", async () => {
    const wrapper: any = mount(EditFormInputs as any, {
      props: { schema: SCHEMA, modelValue: { email: 'a@b.c', name: 'n' }, options: { isFlatten: true } },
      global: { provide: { efiErrorAdapter: jsonApiErrors } },
      attachTo: document.body
    });

    mounted.push(wrapper);
    await settle(wrapper);

    expect(wrapper.vm.setErrors(JSON_API)).toBe(true);
    await settle(wrapper);
    expect(feedback(wrapper)).toEqual(['Taken']);

    const withProp: any = mount(EditFormInputs as any, {
      props: { schema: SCHEMA, modelValue: {}, options: { isFlatten: true }, errorAdapter: laravelErrors },
      global: { provide: { efiErrorAdapter: jsonApiErrors } },
      attachTo: document.body
    });

    mounted.push(withProp);
    await settle(withProp);
    expect(withProp.vm.setErrors(JSON_API)).toBe(false);
  });

  it('errorAdapter: problemDetailsErrors and issuesErrors', async () => {
    const problem = await mountForm({ errorAdapter: problemDetailsErrors });

    expect(problem.vm.setErrors(PROBLEM)).toBe(true);
    await settle(problem);
    expect(feedback(problem)).toEqual(['Taken']);
    expect(problem.vm.unassignedErrors).toEqual({ 'address.city': ['Unknown city'] });

    const zod = await mountForm({ errorAdapter: issuesErrors });

    expect(zod.vm.setErrors(ZOD)).toBe(true);
    await settle(zod);
    expect(feedback(zod)).toEqual(['Taken']);
    expect(zod.vm.unassignedErrors).toEqual({ 'address.rows.1.city': ['Unknown city'] });
  });

  it('an array of adapters: the first that answers wins', async () => {
    const wrapper = await mountForm({ errorAdapter: [jsonApiErrors, problemDetailsErrors, laravelErrors] });

    expect(wrapper.vm.setErrors(PROBLEM)).toBe(true);
    expect(wrapper.vm.errors).toEqual({ email: ['Taken'] });
    expect(wrapper.vm.setErrors({ errors: { name: ['Short'] } })).toBe(true);
    expect(wrapper.vm.errors).toEqual({ name: ['Short'] });
  });

  it('a custom adapter; null (or a throw) keeps the held errors and returns false', async () => {
    const wrapper = await mountForm({
      errorAdapter: (e: any) => (e && e.code === 'E_VALID' ? { email: [e.text] } : null)
    });

    expect(wrapper.vm.setErrors({ code: 'E_VALID', text: 'Custom' })).toBe(true);
    expect(wrapper.vm.errors).toEqual({ email: ['Custom'] });
    expect(wrapper.vm.setErrors(new Error('network'))).toBe(false);
    expect(wrapper.vm.errors).toEqual({ email: ['Custom'] });

    const throwing = await mountForm({
      errorAdapter: () => {
        throw new Error('bad adapter');
      }
    });

    expect(throwing.vm.setErrors({ errors: { email: ['x'] } })).toBe(false);
  });

  it('the Laravel second-argument form keeps working', async () => {
    const wrapper = await mountForm();

    expect(wrapper.vm.setErrors(new Error('422'), { email: ['Taken'] })).toBe(true);
    expect(wrapper.vm.errors).toEqual({ email: ['Taken'] });
  });

  it('setErrors({}) clears; an adapter result of {} clears too', async () => {
    const wrapper = await mountForm({ errorAdapter: jsonApiErrors });

    wrapper.vm.setErrors(JSON_API);
    expect(wrapper.vm.setErrors({ errors: [] })).toBe(true);
    expect(wrapper.vm.errors).toEqual({});
    expect(wrapper.vm.unassignedErrors).toEqual({});
  });
});
