/**
 * A validation still in flight when the form unmounts (submit() then the page changes) must end quietly:
 * the unmount destroys the engine and empties its rule registry, and the pending run used to look up
 * `required`/`min` there and warn "Unknown validation rule" for built-in rules. Found on the demo
 * (Validation page: Submit, then another page).
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { mountForm, settle } from '../../helpers/mountForm';

afterEach(() => {
  vi.restoreAllMocks();
});

const SCHEMA = [
  { type: 'text', key: 'name', label: 'Name', rules: 'required|min:3' },
  { type: 'email', key: 'email', label: 'Email', rules: 'required|email' }
];

describe('validation after unmount', () => {
  it('a submit() in flight when the form unmounts warns about no rule', async () => {
    const wrapper = await mountForm(SCHEMA);
    await settle(wrapper);

    const warn = vi.spyOn(console, 'warn');
    const pending = wrapper.vm.submit();

    wrapper.unmount();
    await pending.catch(() => undefined);
    await new Promise(r => setTimeout(r, 50));

    const unknown = warn.mock.calls.filter(args => String(args[0]).includes('Unknown validation rule'));
    expect(unknown).toEqual([]);
  });

  it('a validate() in flight when the form unmounts resolves and warns about no rule', async () => {
    const wrapper = await mountForm(SCHEMA);
    await settle(wrapper);

    const warn = vi.spyOn(console, 'warn');
    const pending = wrapper.vm.validate();

    wrapper.unmount();
    const result = await pending;

    expect(result).toHaveProperty('valid');
    expect(warn.mock.calls.filter(args => String(args[0]).includes('Unknown validation rule'))).toEqual([]);
  });

  it('a mounted form still validates its built-in rules', async () => {
    const wrapper = await mountForm(SCHEMA);
    await settle(wrapper);

    const result = await wrapper.vm.validate();

    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors)).toEqual(expect.arrayContaining(['name', 'email']));
  });
});
