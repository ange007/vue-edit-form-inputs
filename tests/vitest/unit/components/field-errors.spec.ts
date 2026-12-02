// @vitest-environment jsdom
import { mount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// DONE WHEN: "mount EditFormInputs with an errors prop and assert the message
// renders under the matching field."

const schema: any[] = [
  { type: 'text', key: 'email', label: 'Email' },
  { type: 'text', key: 'name', label: 'Name' }
];

/**
 * Mount with real input components (no stubs) so the `.efi-feedback`
 * element this task adds is actually rendered by the component under test.
 */
function mountForm(propsData: Record<string, any> = {}) {
  // `as any`: the component's exposed API is built at runtime by the composable;
  // vue-tsc can only see the declared props, so we type the wrapper loosely.
  return mount(EditFormInputs as any, {
    props: {
      schema,
      modelValue: { email: 'a@b.c', name: 'Alice' },
      ...propsData
    }
  }) as any;
}

const textOf = (wrapper: any, selector: string): string =>
  wrapper
    .findAll(selector)
    .map((n: any) => n.text())
    .join('\n');

async function mountSettled(propsData: Record<string, any> = {}) {
  // initialize() is async: the schema/inputs are not on screen on the first
  // synchronous tick after mount.
  const wrapper = mountForm(propsData);
  await wrapper.vm.$nextTick();
  await wrapper.vm.$nextTick();
  return wrapper;
}

describe('EditFormInputs — server-side errors channel', () => {
  it('renders the message from the `errors` prop under the matching field', async () => {
    const wrapper = await mountSettled({ errors: { email: ['Taken'] } });

    expect(wrapper.text()).toContain('Taken');
  });

  it('renders it inside `.efi-feedback` under the field, and only for that field', async () => {
    const wrapper = await mountSettled({ errors: { email: ['Taken'] } });

    const feedback = textOf(wrapper, '.efi-feedback');

    expect(feedback).toContain('Taken');
    // The other field must NOT get the server error.
    expect(feedback).not.toContain('Name');
  });

  it('exposes setErrors() and renders what it is given', async () => {
    const wrapper = await mountSettled();

    expect(wrapper.text()).not.toContain('Taken');

    wrapper.vm.setErrors({ email: ['Taken'] });
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Taken');
  });

  it('accepts the whole Axios 422 error (error.response.data.errors)', async () => {
    const wrapper = await mountSettled();
    const error: any = { response: { data: { errors: { email: ['Taken'] } } } };

    wrapper.vm.setErrors(error);
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Taken');
  });

  it("clears a field's server error on its next change", async () => {
    const wrapper = await mountSettled({ errors: { email: ['Taken'] } });

    expect(wrapper.text()).toContain('Taken');

    wrapper.vm.updateInputData('email', 'someone@example.com');
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).not.toContain('Taken');
  });

  it('clearErrors() drops every server error', async () => {
    const wrapper = await mountSettled({ errors: { email: ['Taken'], name: ['Too short'] } });

    expect(wrapper.text()).toContain('Taken');
    expect(wrapper.text()).toContain('Too short');

    wrapper.vm.clearErrors();
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).not.toContain('Taken');
    expect(wrapper.text()).not.toContain('Too short');
  });

  it('updates when the prop changes', async () => {
    const wrapper = await mountSettled({ errors: {} });

    expect(wrapper.text()).not.toContain('Taken');

    await wrapper.setProps({ errors: { email: ['Taken'] } });
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Taken');
  });

  it('a client-validation re-run does not wipe the server errors', async () => {
    const wrapper = await mountSettled({ errors: { email: ['Taken'] } });

    // validateInputs() overwrites the internal error map only.
    await wrapper.vm.validateInputs();
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Taken');
  });
});
