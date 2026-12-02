// @vitest-environment jsdom
/**
 * GAP-9 (probe U8): `disabled`, `readonly` and `required` take the same condition forms as `visible`
 * (an expression string, a rule map, a function) and follow the form data. A string used to leave the
 * field disabled for good (the attribute was set for any value of the data).
 */
import { describe, it, expect } from 'vitest';
import { mountForm } from '../../helpers/mountForm';

const control = (form: any, key: string) => form.find(`[id^="input_${key}_"]`);
const star = (form: any, key: string) =>
  form
    .findAll('div.form-input-wrapper')
    .find((w: any) => w.find(`[id^="input_${key}_"]`).exists())!
    .find('.efi-required')
    .exists();

const FORMS: Array<[string, any]> = [
  ['expression string', "a === 'x'"],
  ['rule map', { a: 'x' }],
  ['function', (d: any) => d.a === 'x']
];

describe('U8 - disabled as a condition', () => {
  for (const [name, condition] of FORMS) {
    it(`${name}: disabled only while the condition holds, and it follows the data`, async () => {
      const schema = [
        { type: 'text', key: 'a' },
        { type: 'text', key: 'c', disabled: condition }
      ];
      const on = await mountForm(schema, { modelValue: { a: 'x' } });
      const off = await mountForm(schema, { modelValue: { a: 'y' } });

      expect(control(on, 'c').attributes('disabled')).toBeDefined();
      expect(control(off, 'c').attributes('disabled')).toBeUndefined();

      await off.setProps({ modelValue: { a: 'x' } });
      await new Promise(r => setTimeout(r, 20));
      expect(control(off, 'c').attributes('disabled')).toBeDefined();

      await off.setProps({ modelValue: { a: 'z' } });
      await new Promise(r => setTimeout(r, 20));
      expect(control(off, 'c').attributes('disabled')).toBeUndefined();
    });
  }

  it('a boolean keeps working', async () => {
    const form = await mountForm([
      { type: 'text', key: 'c', disabled: true },
      { type: 'text', key: 'd', disabled: false }
    ]);

    expect(control(form, 'c').attributes('disabled')).toBeDefined();
    expect(control(form, 'd').attributes('disabled')).toBeUndefined();
  });

  it('a field that reacts to what the user types', async () => {
    const form = await mountForm([
      { type: 'text', key: 'a' },
      { type: 'text', key: 'c', disabled: "a === 'x'" }
    ]);

    await control(form, 'a').setValue('x');
    await new Promise(r => setTimeout(r, 20));
    expect(control(form, 'c').attributes('disabled')).toBeDefined();

    await control(form, 'a').setValue('q');
    await new Promise(r => setTimeout(r, 20));
    expect(control(form, 'c').attributes('disabled')).toBeUndefined();
  });
});

describe('readonly as a condition', () => {
  for (const [name, condition] of FORMS) {
    it(`${name}`, async () => {
      const schema = [
        { type: 'text', key: 'a' },
        { type: 'text', key: 'c', readonly: condition }
      ];
      const on = await mountForm(schema, { modelValue: { a: 'x' } });
      const off = await mountForm(schema, { modelValue: { a: 'y' } });

      expect(control(on, 'c').attributes('readonly')).toBeDefined();
      expect(control(off, 'c').attributes('readonly')).toBeUndefined();
    });
  }
});

describe('required as a condition', () => {
  for (const [name, condition] of FORMS) {
    it(`${name}: the marker, aria-required and the required rule follow the data`, async () => {
      const schema = [
        { type: 'text', key: 'a' },
        { type: 'text', key: 'c', label: 'C', required: condition }
      ];
      const on = await mountForm(schema, { modelValue: { a: 'x', c: '' } });
      const off = await mountForm(schema, { modelValue: { a: 'y', c: '' } });

      expect(star(on, 'c')).toBe(true);
      expect(star(off, 'c')).toBe(false);
      expect(control(on, 'c').attributes('aria-required')).toBe('true');
      expect(control(off, 'c').attributes('aria-required')).toBeUndefined();

      const onResult = await on.vm.validate();
      const offResult = await off.vm.validate();

      expect(onResult.valid).toBe(false);
      expect(Object.keys(onResult.errors)).toEqual(['c']);
      expect(offResult.valid).toBe(true);
    });
  }

  it('the field is valid once it has a value, also while the condition holds', async () => {
    const form = await mountForm(
      [
        { type: 'text', key: 'a' },
        { type: 'text', key: 'c', required: "a === 'x'" }
      ],
      { modelValue: { a: 'x', c: 'filled' } }
    );

    expect((await form.vm.validate()).valid).toBe(true);
  });

  it('required: true is a rule too (the marker alone used to be all it did)', async () => {
    const form = await mountForm([{ type: 'text', key: 'c', required: true }], { modelValue: { c: '' } });

    expect((await form.vm.validate()).valid).toBe(false);
  });

  it('a field hidden by its visible condition is not required', async () => {
    const form = await mountForm(
      [
        { type: 'text', key: 'a' },
        { type: 'text', key: 'c', required: true, visible: "a === 'x'" }
      ],
      { modelValue: { a: 'y', c: '' } }
    );

    expect((await form.vm.validate()).valid).toBe(true);
  });

  it('the condition of a field inside a section reads the sibling outside it', async () => {
    const form = await mountForm(
      [
        { type: 'text', key: 'a' },
        { type: 'section', key: 'extra', inputs: [{ type: 'text', key: 'c', label: 'C', required: "a === 'x'" }] }
      ],
      { modelValue: { a: 'x', c: '' } }
    );

    expect(star(form, 'c')).toBe(true);
  });
});
