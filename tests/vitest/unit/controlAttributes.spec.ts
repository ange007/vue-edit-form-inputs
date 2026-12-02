import { describe, it, expect } from 'vitest';
import { deriveControlAttributes } from '../../../src/utils/controlAttributes';

/** Builds a minimal raw-schema input (the shape adapters feed into the utility). */
function input(schema: any = {}): any {
  return { schema };
}

describe('deriveControlAttributes', () => {
  it('returns only the key as name when nothing else is defined', () => {
    expect(deriveControlAttributes(input({ key: 'username', type: 'text' }))).toEqual({
      name: 'username'
    });
  });

  it('returns an empty object for an empty input', () => {
    expect(deriveControlAttributes(input({}))).toEqual({});
    expect(deriveControlAttributes({})).toEqual({});
    expect(deriveControlAttributes(undefined)).toEqual({});
  });

  it('does not include undefined keys', () => {
    const attrs = deriveControlAttributes(input({ key: 'x', type: 'color' }));
    expect(attrs).toEqual({ name: 'x' });
    expect('required' in attrs).toBe(false);
    expect('aria-required' in attrs).toBe(false);
    expect('inputmode' in attrs).toBe(false);
    expect('autocomplete' in attrs).toBe(false);
  });

  it('maps text-family types to inputmode', () => {
    expect(deriveControlAttributes(input({ key: 'e', type: 'email' })).inputmode).toBe('email');
    expect(deriveControlAttributes(input({ key: 't', type: 'tel' })).inputmode).toBe('tel');
    expect(deriveControlAttributes(input({ key: 'u', type: 'url' })).inputmode).toBe('url');
    expect(deriveControlAttributes(input({ key: 's', type: 'search' })).inputmode).toBe('search');
    expect(deriveControlAttributes(input({ key: 't2', type: 'text' })).inputmode).toBeUndefined();
  });

  it('defaults number inputmode to numeric, decimal only for fractional steps', () => {
    expect(deriveControlAttributes(input({ key: 'n', type: 'number' })).inputmode).toBe('numeric');
    expect(deriveControlAttributes(input({ key: 'n', type: 'number', step: 'any' })).inputmode).toBe('decimal');
    expect(deriveControlAttributes(input({ key: 'n', type: 'number', step: 1 })).inputmode).toBe('numeric');
    expect(deriveControlAttributes(input({ key: 'n', type: 'number', step: 0.01 })).inputmode).toBe('decimal');
  });

  it('maps autocomplete for email, password, tel and url', () => {
    expect(deriveControlAttributes(input({ key: 'e', type: 'email' })).autocomplete).toBe('email');
    expect(deriveControlAttributes(input({ key: 'pw', type: 'password' })).autocomplete).toBe('current-password');
    expect(deriveControlAttributes(input({ key: 't', type: 'tel' })).autocomplete).toBe('tel');
    expect(deriveControlAttributes(input({ key: 'u', type: 'url' })).autocomplete).toBe('url');
    expect(deriveControlAttributes(input({ key: 'x', type: 'text' })).autocomplete).toBeUndefined();
  });

  it('uses new-password for a confirmation field', () => {
    expect(deriveControlAttributes(input({ key: 'confirm_password', type: 'password' })).autocomplete).toBe(
      'new-password'
    );
    expect(deriveControlAttributes(input({ key: 'password_new', type: 'password' })).autocomplete).toBe('new-password');
  });

  it('sets required and aria-required from a required flag', () => {
    const attrs = deriveControlAttributes(input({ key: 'r', type: 'text', required: true }));
    expect(attrs.required).toBe(true);
    expect(attrs['aria-required']).toBe('true');
  });

  it('sets required and aria-required from a required rule (string)', () => {
    const attrs = deriveControlAttributes(input({ key: 'r', type: 'text', rules: 'required|email' }));
    expect(attrs.required).toBe(true);
    expect(attrs['aria-required']).toBe('true');
  });

  it('sets required and aria-required from a required rule (array)', () => {
    const attrs = deriveControlAttributes(input({ key: 'r', type: 'text', rules: [{ required: true }, { min: 3 }] }));
    expect(attrs.required).toBe(true);
    expect(attrs['aria-required']).toBe('true');
  });

  it('omits required keys when not required', () => {
    const attrs = deriveControlAttributes(input({ key: 'r', type: 'text', rules: 'email' }));
    expect(attrs.required).toBeUndefined();
    expect(attrs['aria-required']).toBeUndefined();
  });

  it('lets schema.props.name override the derived name', () => {
    const attrs = deriveControlAttributes(input({ key: 'k', type: 'text', props: { name: 'x' } }));
    expect(attrs.name).toBe('x');
  });

  it('lets schema.props.inputmode override the derived inputmode', () => {
    const attrs = deriveControlAttributes(input({ key: 'n', type: 'number', props: { inputmode: 'decimal' } }));
    expect(attrs.inputmode).toBe('decimal');
  });

  it('lets schema.props.autocomplete override the derived autocomplete', () => {
    const attrs = deriveControlAttributes(
      input({ key: 'pw', type: 'password', props: { autocomplete: 'new-password' } })
    );
    expect(attrs.autocomplete).toBe('new-password');
  });

  it('ignores undefined prop values instead of replacing derived defaults', () => {
    const attrs = deriveControlAttributes(
      input({
        key: 'e',
        type: 'email',
        props: { name: undefined, inputmode: undefined, autocomplete: undefined }
      })
    );
    expect(attrs.name).toBe('e');
    expect(attrs.inputmode).toBe('email');
    expect(attrs.autocomplete).toBe('email');
  });

  it('supports the isRequired() method on the input', () => {
    const attrs = deriveControlAttributes({
      key: 'r',
      type: 'text',
      isRequired: () => true
    });
    expect(attrs.required).toBe(true);
    expect(attrs['aria-required']).toBe('true');
  });

  it('reads name/inputmode/autocomplete overrides through getOption()', () => {
    const attrs = deriveControlAttributes({
      getKey: () => 'email_field',
      getType: () => 'email',
      getOption: (key: string) => ({ name: 'contact', inputmode: 'text', autocomplete: 'off' })[key]
    });
    expect(attrs.name).toBe('contact');
    expect(attrs.inputmode).toBe('text');
    expect(attrs.autocomplete).toBe('off');
  });

  it('lets schema.props win over getOption() overrides', () => {
    const attrs = deriveControlAttributes({
      schema: { key: 'pw', type: 'password', props: { name: 'fromSchema', autocomplete: 'off' } },
      getKey: () => 'pw',
      getOption: (key: string) => ({ name: 'secret', inputmode: 'text', autocomplete: 'new-password' })[key]
    });
    expect(attrs.name).toBe('fromSchema');
    expect(attrs.inputmode).toBe('text');
    expect(attrs.autocomplete).toBe('off');
  });

  it('falls back to schema.props when getOption() has no override', () => {
    const attrs = deriveControlAttributes({
      schema: { key: 'pw', type: 'password', props: { name: 'fromSchema', autocomplete: 'off' } },
      getKey: () => 'pw',
      getOption: () => undefined
    });
    expect(attrs.name).toBe('fromSchema');
    expect(attrs.autocomplete).toBe('off');
  });

  it('falls back to toObject() when getOption() is absent', () => {
    const attrs = deriveControlAttributes({
      getKey: () => 'tel_field',
      getType: () => 'tel',
      toObject: () => ({ key: 'tel_field', type: 'tel', name: 'phone', inputmode: 'tel', autocomplete: 'tel' })
    });
    expect(attrs.name).toBe('phone');
    expect(attrs.inputmode).toBe('tel');
    expect(attrs.autocomplete).toBe('tel');
  });

  it('reads required from getOption() when isRequired() is absent', () => {
    const attrs = deriveControlAttributes({
      getKey: () => 'r',
      getType: () => 'text',
      getOption: (key: string) => (key === 'required' ? true : undefined)
    });
    expect(attrs.required).toBe(true);
    expect(attrs['aria-required']).toBe('true');
  });

  it('reads a required rule from getOption() when isRequired() is absent', () => {
    const attrs = deriveControlAttributes({
      getKey: () => 'r',
      getType: () => 'text',
      getOption: (key: string) => (key === 'rules' ? 'required|email' : undefined)
    });
    expect(attrs.required).toBe(true);
    expect(attrs['aria-required']).toBe('true');
  });
});
