// @vitest-environment jsdom
import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// DONE WHEN: "mounts EditFormInputs with text inputs whose rules are
// 'required,email', [{name:'required', message:'Need it'}], 'required_if:x,1'
// and 'regex:/^a,required|b$/', and shows the required marker on the first two
// only. It fails on the base (the base's own split on /[|,]/ misses the object
// form and finds 'required' inside the regex) and passes after."

const schema: any[] = [
  { type: 'text', key: 'a1', label: 'A1', rules: 'required,email' },
  { type: 'text', key: 'a2', label: 'A2', rules: [{ name: 'required', message: 'Need it' }] },
  { type: 'text', key: 'a3', label: 'A3', rules: 'required_if:x,1' },
  { type: 'text', key: 'a4', label: 'A4', rules: 'regex:/^a,required|b$/' }
];

/**
 * Mount with real input components (no stubs) so the `label` with the
 * `.efi-required` marker is rendered by the component under test, like
 * field-errors.spec.ts does.
 *
 * `as any` at this one call site: the component's exposed API is built at
 * runtime by the composable, so vue-tsc cannot see it. The returned wrapper is
 * still a typed `VueWrapper<any>`, so `find`/`findAll` below stay type-checked.
 */
function mountForm(schema: any[], modelValue: Record<string, any>): VueWrapper<any> {
  return mount(EditFormInputs as any, {
    props: { schema, modelValue }
  }) as VueWrapper<any>;
}

async function mountSettled(schema: any[], modelValue: Record<string, any>) {
  // initialize() is async: the schema/inputs are not on screen on the first
  // synchronous tick after mount.
  const wrapper = mountForm(schema, modelValue);
  await wrapper.vm.$nextTick();
  await wrapper.vm.$nextTick();
  return wrapper;
}

// The label's `for` is `input_<key>_<index>` (getInputKey with withId), so
// each field's star can be addressed independently.
const hasStar = (wrapper: VueWrapper<any>, key: string, index: number): boolean =>
  wrapper.find(`label[for^="input_${key}_${index}"] .efi-required`).exists();

describe('EditFormInputs — required marker reads the rule parser', () => {
  it('shows the required marker for the comma-joined "required,email"', async () => {
    const wrapper = await mountSettled(schema, { a1: '', a2: '', a3: '', a4: '' });

    expect(hasStar(wrapper, 'a1', 0)).toBe(true);
  });

  it('shows the required marker for the object rule [{name: required, message: ...}]', async () => {
    const wrapper = await mountSettled(schema, { a1: '', a2: '', a3: '', a4: '' });

    expect(hasStar(wrapper, 'a2', 1)).toBe(true);
  });

  it('does NOT show the marker for "required_if:x,1" — it is a different rule', async () => {
    const wrapper = await mountSettled(schema, { a1: '', a2: '', a3: '', a4: '' });

    expect(hasStar(wrapper, 'a3', 2)).toBe(false);
  });

  it('does NOT show the marker when "required" only appears inside a regex pattern', async () => {
    const wrapper = await mountSettled(schema, { a1: '', a2: '', a3: '', a4: '' });

    expect(hasStar(wrapper, 'a4', 3)).toBe(false);
  });

  it('exactly the first two of the four inputs carry the marker', async () => {
    const wrapper = await mountSettled(schema, { a1: '', a2: '', a3: '', a4: '' });

    const stars = wrapper.findAll('.efi-required');

    expect(stars).toHaveLength(2);
    expect(hasStar(wrapper, 'a1', 0)).toBe(true);
    expect(hasStar(wrapper, 'a2', 1)).toBe(true);
    expect(hasStar(wrapper, 'a3', 2)).toBe(false);
    expect(hasStar(wrapper, 'a4', 3)).toBe(false);
  });

  // The null/empty-rules path of hasRequiredRule: a field with no rules at all
  // (or with an empty string) must not grow a star, and the plain
  // array-of-strings rules form — what the server sends for `setRules(['required'])` —
  // must still read as required.
  it('has no star for rules=null/"" and one for the ["required","email"] array form', async () => {
    const wrapper = await mountSettled(
      [
        { type: 'text', key: 'b1', label: 'B1' },
        { type: 'text', key: 'b2', label: 'B2', rules: null },
        { type: 'text', key: 'b3', label: 'B3', rules: '' },
        { type: 'text', key: 'b4', label: 'B4', rules: ['required', 'email'] }
      ],
      { b1: '', b2: '', b3: '', b4: '' }
    );

    const stars = wrapper.findAll('.efi-required');

    expect(stars).toHaveLength(1);
    expect(hasStar(wrapper, 'b4', 3)).toBe(true);
    expect(hasStar(wrapper, 'b1', 0)).toBe(false);
    expect(hasStar(wrapper, 'b2', 1)).toBe(false);
    expect(hasStar(wrapper, 'b3', 2)).toBe(false);
  });
});
