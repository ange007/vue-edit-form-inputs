// @vitest-environment jsdom
import { shallowMount } from '@vue/test-utils';
import { describe, it, expect } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

// Regression coverage for the validation subsystem being disconnected in the live
// render path (DefaultInput.validate() was a hard-coded no-op; the real ValidationEngine
// was only reachable from a dead composable). These tests validate THROUGH the mounted
// component (wrapper.vm.validateInputs + wrapper.vm.errors), which is the exact path that
// was silently always-valid before — isolated ValidationEngine.spec.ts never caught it.

function mountForm(schema: any[], data: Record<string, any> = {}) {
  return shallowMount(EditFormInputs as any, {
    props: {
      schema,
      modelValue: data,
      options: { isFlatten: true }
    },
    global: {
      stubs: {
        TextInput: true,
        NumberInput: true,
        SelectInput: true,
        TextareaInput: true
      }
    }
  });
}

const tick = (w: any) =>
  Promise.resolve()
    .then(() => w.vm.$nextTick())
    .then(() => new Promise(r => setTimeout(r, 10)));

describe('Validation — live component path (regression)', () => {
  it('required rule fails on empty value and surfaces an error', async () => {
    const wrapper = mountForm(
      [{ type: 'text', key: 'username', label: 'Username', validation: [{ name: 'required' }] }],
      {}
    );
    await tick(wrapper);

    const result = await wrapper.vm.validateInputs();

    expect(result.valid).toBe(false);
    expect(result.errors.username).toBeDefined();
    expect(result.errors.username.length).toBeGreaterThan(0);
    expect(wrapper.vm.errors.username).toBeDefined();
  });

  it('required rule passes when value present', async () => {
    const wrapper = mountForm(
      [{ type: 'text', key: 'username', label: 'Username', validation: [{ name: 'required' }] }],
      { username: 'alice' }
    );
    await tick(wrapper);

    const result = await wrapper.vm.validateInputs();

    expect(result.valid).toBe(true);
    expect(result.errors.username).toBeUndefined();
  });

  it('string rule "min:5" parses params and validates numerically', async () => {
    const wrapper = mountForm([{ type: 'number', key: 'age', label: 'Age', validation: ['min:5'] }], { age: 3 });
    await tick(wrapper);

    let result = await wrapper.vm.validateInputs();
    expect(result.valid).toBe(false); // 3 < 5

    wrapper.vm.updateData({ age: 10 });
    await tick(wrapper);
    result = await wrapper.vm.validateInputs();
    expect(result.valid).toBe(true); // 10 >= 5
  });

  it('"min:5" rejects the falsy-but-invalid value 0 (zero-value regression)', async () => {
    const wrapper = mountForm([{ type: 'number', key: 'age', label: 'Age', validation: ['min:5'] }], { age: 0 });
    await tick(wrapper);

    const result = await wrapper.vm.validateInputs();

    expect(result.valid).toBe(false); // 0 must NOT short-circuit to valid
  });

  it('email rule validates format', async () => {
    const wrapper = mountForm([{ type: 'text', key: 'email', label: 'Email', validation: [{ name: 'email' }] }], {
      email: 'not-an-email'
    });
    await tick(wrapper);

    const result = await wrapper.vm.validateInputs();

    expect(result.valid).toBe(false);
  });

  it('legacy string "rules" (pipe-separated) still work through the component', async () => {
    const wrapper = mountForm([{ type: 'text', key: 'code', label: 'Code', rules: 'required|minLength:3' }], {
      code: 'ab'
    });
    await tick(wrapper);

    const result = await wrapper.vm.validateInputs();

    expect(result.valid).toBe(false); // 'ab'.length 2 < 3
  });
});
