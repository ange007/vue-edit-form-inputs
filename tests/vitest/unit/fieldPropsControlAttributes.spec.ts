/**
 * completeFieldProps must carry the derived control attributes (name, required,
 * aria-required, inputmode, autocomplete) into the props it hands to the
 * adapters — the same values deriveControlAttributes produces — while keeping
 * the existing behavior: the key fallback only sets name when nothing else
 * defined it, and base props from getInputProps are preserved.
 */
import { describe, it, expect } from 'vitest';
import { completeFieldProps } from '../../../src/utils/fieldBindings';

/** Wraps a raw schema the way the input model exposes it (schema + getKey). */
function makeInput(schema: any) {
  return { schema, getKey: () => schema.key };
}

/** baseProps simulates what getInputProps already produced for the input. */
function withDynamic(baseProps: Record<string, any> = {}) {
  return {
    getInputPropsWithDynamic: (input: any) =>
      completeFieldProps({ ...baseProps }, input, {
        loadedOptions: {},
        formOptions: {},
        httpGet: null,
        currentLang: 'en',
        locale: undefined,
        formSelectsLanguage: false
      })
  };
}

describe('completeFieldProps — control attributes', () => {
  it('carries the derived attributes onto inputProps for each input', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    expect(getInputPropsWithDynamic(makeInput({ key: 'username', type: 'text' }))).toMatchObject({
      fieldKey: 'username',
      name: 'username'
    });

    expect(getInputPropsWithDynamic(makeInput({ key: 'email', type: 'email' }))).toMatchObject({
      name: 'email',
      inputmode: 'email',
      autocomplete: 'email'
    });

    expect(getInputPropsWithDynamic(makeInput({ key: 'phone', type: 'tel' }))).toMatchObject({
      name: 'phone',
      inputmode: 'tel',
      autocomplete: 'tel'
    });

    expect(getInputPropsWithDynamic(makeInput({ key: 'homepage', type: 'url' }))).toMatchObject({
      name: 'homepage',
      inputmode: 'url',
      autocomplete: 'url'
    });

    expect(getInputPropsWithDynamic(makeInput({ key: 'query', type: 'search' }))).toMatchObject({
      name: 'query',
      inputmode: 'search'
    });
  });

  it('sets required and aria-required from a required validation rule', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    expect(getInputPropsWithDynamic(makeInput({ key: 'title', type: 'text', rules: 'required' }))).toMatchObject({
      required: true,
      'aria-required': 'true'
    });
    expect(getInputPropsWithDynamic(makeInput({ key: 'title', type: 'text', rules: 'required|min:3' }))).toMatchObject({
      required: true,
      'aria-required': 'true'
    });
    expect(
      getInputPropsWithDynamic(makeInput({ key: 'title', type: 'text', rules: [{ required: true }, { min: 3 }] }))
    ).toMatchObject({ required: true, 'aria-required': 'true' });
  });

  it('omits required and aria-required when the field is not required', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    const props = getInputPropsWithDynamic(makeInput({ key: 'note', type: 'text', rules: 'min:3' }));
    expect(props.required).toBeUndefined();
    expect(props['aria-required']).toBeUndefined();
  });

  it('sets required and aria-required from the schema required flag', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    expect(getInputPropsWithDynamic(makeInput({ key: 'note', type: 'text', required: true }))).toMatchObject({
      required: true,
      'aria-required': 'true'
    });
  });

  it('defaults number inputmode to numeric and switches to decimal only for fractional steps', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    expect(getInputPropsWithDynamic(makeInput({ key: 'qty', type: 'number' })).inputmode).toBe('numeric');
    expect(getInputPropsWithDynamic(makeInput({ key: 'qty', type: 'number', step: 1 })).inputmode).toBe('numeric');
    expect(getInputPropsWithDynamic(makeInput({ key: 'price', type: 'number', step: 0.01 })).inputmode).toBe('decimal');
    expect(getInputPropsWithDynamic(makeInput({ key: 'price', type: 'number', step: 'any' })).inputmode).toBe(
      'decimal'
    );
  });

  it('maps autocomplete for password: current-password, new-password only for a confirmation field', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    expect(getInputPropsWithDynamic(makeInput({ key: 'password', type: 'password' })).autocomplete).toBe(
      'current-password'
    );
    expect(getInputPropsWithDynamic(makeInput({ key: 'password_confirmation', type: 'password' })).autocomplete).toBe(
      'new-password'
    );
    expect(getInputPropsWithDynamic(makeInput({ key: 'password_new', type: 'password' })).autocomplete).toBe(
      'new-password'
    );
  });

  it('lets schema.props overrides win over the derived defaults', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    expect(getInputPropsWithDynamic(makeInput({ key: 'k', type: 'text', props: { name: 'custom' } })).name).toBe(
      'custom'
    );
    expect(
      getInputPropsWithDynamic(makeInput({ key: 'n', type: 'number', props: { inputmode: 'decimal' } })).inputmode
    ).toBe('decimal');
    expect(
      getInputPropsWithDynamic(makeInput({ key: 'email', type: 'email', props: { autocomplete: 'off' } })).autocomplete
    ).toBe('off');
  });

  it('never overwrites a schema-provided name with the key (getInputProps tier 1)', () => {
    const { getInputPropsWithDynamic } = withDynamic({ name: 'schema_name' });

    expect(getInputPropsWithDynamic(makeInput({ key: 'username', type: 'text' })).name).toBe('schema_name');
  });

  it('keeps the key as the name fallback when the schema defines no name', () => {
    const { getInputPropsWithDynamic } = withDynamic();

    expect(getInputPropsWithDynamic(makeInput({ key: 'username', type: 'text' })).name).toBe('username');
    expect(getInputPropsWithDynamic(makeInput({ key: 'username', type: 'text' })).fieldKey).toBe('username');
  });

  it('preserves the base props produced by getInputProps and keeps the existing behavior', () => {
    const { getInputPropsWithDynamic } = withDynamic({ placeholder: 'Type…', type: 'text' });

    const props = getInputPropsWithDynamic(makeInput({ key: 'note', type: 'text' }));
    expect(props.placeholder).toBe('Type…');
    expect(props.type).toBe('text');
    expect(props.currentLanguage).toBe('en');
    // A plain text field derives no inputmode/autocomplete — they stay absent.
    expect(props.inputmode).toBeUndefined();
    expect(props.autocomplete).toBeUndefined();
  });
});
