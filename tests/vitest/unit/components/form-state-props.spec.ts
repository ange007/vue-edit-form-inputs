// @vitest-environment jsdom
/**
 * The form-state API on the mounted component: the instance surface a wrapper calls through a
 * template ref (validate/reset/submit/setErrors/focusFirstInvalid/fieldMeta), the `submit` /
 * `invalid` events, and the `disabled` / `readonly` / `busy` props reaching every field, the
 * structures' own controls and the nested forms. The composable side is
 * tests/vitest/unit/composables/formStateApi.spec.ts.
 */
import { mount } from '@vue/test-utils';
import { describe, it, expect, afterEach } from 'vitest';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const SCHEMA: any[] = [
  { type: 'text', key: 'name', label: 'Name', validation: ['required'] },
  { type: 'text', key: 'email', label: 'Email', validation: ['required'] },
  {
    type: 'section',
    key: 'extra',
    label: 'Extra',
    inputs: [{ type: 'text', key: 'city', label: 'City', validation: ['required'] }]
  },
  { type: 'list', key: 'rows', label: 'Rows', inputs: [{ type: 'text', key: 'cell', label: 'Cell' }] }
];

let mounted: any[] = [];

afterEach(() => {
  mounted.forEach(w => w.unmount());
  mounted = [];
});

/** Settle: initialize() is async and the nested forms are async components. */
async function settle(wrapper: any) {
  for (let i = 0; i < 5; i++) {
    await wrapper.vm.$nextTick();
    await new Promise(r => setTimeout(r, 10));
  }
}

async function mountForm(props: Record<string, any> = {}) {
  const wrapper: any = mount(EditFormInputs as any, {
    props: {
      schema: SCHEMA,
      modelValue: { name: 'Alice', email: '', city: '' },
      options: { isFlatten: true },
      ...props
    },
    attachTo: document.body
  });

  mounted.push(wrapper);
  await settle(wrapper);

  return wrapper;
}

const control = (wrapper: any, key: string) => wrapper.find(`input[id^="input_${key}_"]`);

describe('EditFormInputs - the instance surface (template ref)', () => {
  it('exposes validate, reset, submit, setErrors, focusFirstInvalid and fieldMeta', async () => {
    const vm = (await mountForm()).vm;

    for (const method of [
      'validate',
      'reset',
      'submit',
      'setErrors',
      'focusFirstInvalid',
      'getFieldMeta',
      'markTouched'
    ]) {
      expect(typeof vm[method]).toBe('function');
    }

    expect(vm.fieldMeta.name).toEqual({ touched: false, dirty: false, valid: true });
  });

  it('validate() covers the fields of a nested form (Section)', async () => {
    const vm = (await mountForm()).vm;

    const result = await vm.validate();

    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors).sort()).toEqual(['city', 'email']);
  });

  it('submit() emits `submit` with the data when valid', async () => {
    const wrapper = await mountForm({ modelValue: { name: 'Alice', email: 'a@b.c', city: 'Kyiv' } });

    await expect(wrapper.vm.submit()).resolves.toBe(true);
    expect(wrapper.emitted('submit')).toHaveLength(1);
    expect(wrapper.emitted('submit')[0][0]).toMatchObject({ name: 'Alice', email: 'a@b.c' });
    expect(wrapper.emitted('invalid')).toBeUndefined();
  });

  it('submit() when invalid: emits `invalid`, no `submit`, focuses the first invalid field', async () => {
    const wrapper = await mountForm();

    await expect(wrapper.vm.submit()).resolves.toBe(false);
    expect(wrapper.emitted('submit')).toBeUndefined();
    expect(Object.keys(wrapper.emitted('invalid')[0][0]).sort()).toEqual(['city', 'email']);
    expect(document.activeElement).toBe(control(wrapper, 'email').element);
  });

  it('a blur marks the field touched; typing marks it dirty; reset() makes it pristine and syncs v-model', async () => {
    const wrapper = await mountForm();

    await control(wrapper, 'email').trigger('focusout');
    expect(wrapper.vm.fieldMeta.email).toMatchObject({ touched: true, dirty: false });

    await control(wrapper, 'name').setValue('Bob');
    await settle(wrapper);
    // Typing dirties, it does not touch: touched is the blur.
    expect(wrapper.vm.fieldMeta.name).toMatchObject({ touched: false, dirty: true });
    expect(wrapper.vm.hasChanges).toBe(true);
    await control(wrapper, 'name').trigger('focusout');
    expect(wrapper.vm.fieldMeta.name).toMatchObject({ touched: true, dirty: true });

    wrapper.vm.reset();
    await settle(wrapper);

    expect(wrapper.vm.hasChanges).toBe(false);
    expect(wrapper.vm.fieldMeta.name).toEqual({ touched: false, dirty: false, valid: true });
    const updates = wrapper.emitted('update:modelValue');
    expect(updates[updates.length - 1][0]).toMatchObject({ name: 'Alice' });
  });
});

describe('EditFormInputs - blur marks touched only when focus leaves the field', () => {
  it('a focus move inside the same field wrapper is not a blur', async () => {
    const wrapper = await mountForm();
    const name = control(wrapper, 'name');
    const inside = document.createElement('button');

    name.element.closest('.form-input-wrapper')!.appendChild(inside);
    await name.trigger('focusout', { relatedTarget: inside });
    await settle(wrapper);

    expect(wrapper.vm.fieldMeta.name.touched).toBe(false);
  });

  it('a focus move to another field is a blur', async () => {
    const wrapper = await mountForm();

    await control(wrapper, 'name').trigger('focusout', { relatedTarget: control(wrapper, 'email').element });

    expect(wrapper.vm.fieldMeta.name.touched).toBe(true);
    expect(wrapper.vm.fieldMeta.email.touched).toBe(false);
  });

  it('no relatedTarget (a click on a non-focusable popup row): decided by where the focus is next tick', async () => {
    const wrapper = await mountForm();
    const name = control(wrapper, 'name');

    // Focus is still inside the field: not touched.
    name.element.focus();
    await name.trigger('focusout');
    await settle(wrapper);
    expect(wrapper.vm.fieldMeta.name.touched).toBe(false);

    // Focus really left: touched.
    name.element.blur();
    await settle(wrapper);
    expect(wrapper.vm.fieldMeta.name.touched).toBe(true);
  });
});

describe('EditFormInputs - server errors no field renders', () => {
  it('shows them as a form-level alert (slot `form-errors`), and the next submit() clears them', async () => {
    const wrapper = await mountForm({ modelValue: { name: 'Alice', email: 'a@b.c', city: 'X' } });

    expect(wrapper.find('.efi-form-errors').exists()).toBe(false);

    wrapper.vm.setErrors({ 'rows.1.cell': ['The cell is invalid.'] });
    await settle(wrapper);

    expect(wrapper.find('.efi-form-errors').text()).toBe('The cell is invalid.');
    expect(wrapper.vm.isValid).toBe(true);

    await expect(wrapper.vm.submit()).resolves.toBe(true);
    await settle(wrapper);

    expect(wrapper.emitted('submit')).toHaveLength(1);
    expect(wrapper.find('.efi-form-errors').exists()).toBe(false);
  });
});

describe('EditFormInputs - disabled / readonly / busy props', () => {
  it('unlocked: no lock markup at all', async () => {
    const wrapper = await mountForm();

    expect(wrapper.attributes('aria-busy')).toBeUndefined();
    expect(wrapper.classes().filter((c: string) => c.startsWith('efi-form--'))).toEqual([]);
    expect(control(wrapper, 'name').attributes('disabled')).toBeUndefined();
  });

  it('disabled: every field (nested too) and the structure controls are disabled', async () => {
    const wrapper = await mountForm({ disabled: true });

    expect(control(wrapper, 'name').attributes('disabled')).toBeDefined();
    expect(control(wrapper, 'city').attributes('disabled')).toBeDefined();
    const listButtons = wrapper.findAll('.list-wrapper button');
    expect(listButtons.length).toBeGreaterThan(0);
    listButtons.forEach((b: any) => expect(b.attributes('disabled')).toBeDefined());
    expect(wrapper.classes()).toContain('efi-form--disabled');
  });

  it('readonly: fields are readonly (not disabled), structures locked', async () => {
    const wrapper = await mountForm({ readonly: true });

    expect(control(wrapper, 'name').attributes('readonly')).toBeDefined();
    expect(control(wrapper, 'name').attributes('disabled')).toBeUndefined();
    expect(control(wrapper, 'city').attributes('readonly')).toBeDefined();
    wrapper.findAll('.list-wrapper button').forEach((b: any) => expect(b.attributes('disabled')).toBeDefined());
  });

  it('busy: aria-busy on the form, fields disabled, submit() refused; lifting it unlocks', async () => {
    const wrapper = await mountForm({ busy: true, modelValue: { name: 'Alice', email: 'a@b.c', city: 'Kyiv' } });

    expect(wrapper.attributes('aria-busy')).toBe('true');
    expect(control(wrapper, 'name').attributes('disabled')).toBeDefined();
    await expect(wrapper.vm.submit()).resolves.toBe(false);
    expect(wrapper.emitted('submit')).toBeUndefined();

    await wrapper.setProps({ busy: false });
    await settle(wrapper);

    expect(wrapper.attributes('aria-busy')).toBeUndefined();
    expect(control(wrapper, 'name').attributes('disabled')).toBeUndefined();
    await expect(wrapper.vm.submit()).resolves.toBe(true);
  });

  it('a locked form emits no edits, even from a control that ignores its disabled prop', async () => {
    const wrapper = await mountForm({ readonly: true });

    await control(wrapper, 'name').setValue('Mallory');
    await settle(wrapper);

    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.vm.data.name).toBe('Alice');
  });
});
