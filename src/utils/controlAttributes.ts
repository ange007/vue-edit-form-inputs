/**
 * Derives the HTML control attributes (name, required, aria-required, inputmode, autocomplete) of a field.
 * One shared rule so every adapter binds the same values; missing values are omitted (undefined) so they
 * never render as a literal `null`/empty attribute.
 */

const INPUTMODE_BY_TYPE: Record<string, string> = {
  tel: 'tel',
  url: 'url',
  email: 'email',
  search: 'search'
};

const AUTOCOMPLETE_BY_TYPE: Record<string, string> = {
  email: 'email',
  password: 'current-password', // switched to 'new-password' for a confirmation field
  tel: 'tel',
  url: 'url'
};

const TEXT_TYPES = ['text', 'email', 'password', 'tel', 'url', 'search'];

function readOption(input: any, key: string): any {
  if (!input) {
    return undefined;
  }

  if (typeof input.getOption === 'function') {
    const fromGet = input.getOption(key);

    if (fromGet !== undefined) {
      return fromGet;
    }
  }

  const object = typeof input.toObject === 'function' ? input.toObject() : input.schema;

  return object ? object[key] : undefined;
}

/** True from the `required` flag or a `required` entry in `rules` (the common server-driven case). */
export function isRequiredField(input: any): boolean {
  if (!input) {
    return false;
  }

  if (typeof input.isRequired === 'function' && input.isRequired()) {
    return true;
  }

  const flag = readOption(input, 'required');

  if (flag === true || flag === 'true' || flag === 1 || flag === '1') {
    return true;
  }

  const rules: any = readOption(input, 'rules');

  if (typeof rules === 'string') {
    return rules
      .split(/[|,]/)
      .map((r: string) => r.trim())
      .includes('required');
  }

  if (Array.isArray(rules)) {
    return rules.some((r: any) => (typeof r === 'string' ? r === 'required' : r && r.required));
  }

  return false;
}

function readStep(input: any): any {
  return readOption(input, 'step');
}

/** Fractional input only for an explicit fractional step or `any`; otherwise the numeric keypad. */
function numberAllowsFraction(step: any): boolean {
  if (step === undefined || step === null || step === '') {
    return false;
  }

  if (step === 'any') {
    return true;
  }

  const n = typeof step === 'string' ? Number(step) : step;

  if (typeof n === 'number' && Number.isFinite(n)) {
    return !Number.isInteger(n);
  }

  return false;
}

export interface ControlAttributes {
  name?: string;
  required?: boolean;
  'aria-required'?: 'true';
  inputmode?: string;
  autocomplete?: string;
}

/**
 * - `name`: `schema.props.name` or `options.name` wins, else the field key.
 * - `required` + `aria-required`: from the required flag or a `required` rule.
 * - `inputmode`: type-driven (`schema.props.inputmode` or `options.inputmode` wins); number is `numeric`
 *   unless the schema allows fractional steps, then `decimal`.
 * - `autocomplete`: type-driven (`schema.props.autocomplete` or `options.autocomplete` wins); password is
 *   `current-password`, or `new-password` when the key names a confirmation field.
 */
export function deriveControlAttributes(input: any): ControlAttributes {
  if (!input) {
    return {};
  }

  const schema: any = input.schema || (typeof input.toObject === 'function' ? input.toObject() : {});
  const key = input.getKey ? input.getKey() : schema.key;
  const type: string = schema && schema.type ? String(schema.type) : '';
  const schemaProps: any = (schema && typeof schema.props === 'object' && schema.props) || {};

  const attrs: ControlAttributes = {};

  const name =
    (typeof schemaProps.name === 'string' && schemaProps.name) ||
    readOption(input, 'name') ||
    (key !== undefined && key !== null ? String(key) : undefined);

  if (name) {
    attrs.name = name;
  }

  const required = isRequiredField(input);

  if (required) {
    attrs.required = true;
    attrs['aria-required'] = 'true';
  }

  let inputmode: string | undefined;

  if (type === 'number') {
    inputmode = numberAllowsFraction(readStep(input)) ? 'decimal' : 'numeric';
  } else if (TEXT_TYPES.includes(type)) {
    inputmode = INPUTMODE_BY_TYPE[type];
  }

  const inputmodeOverride =
    (typeof schemaProps.inputmode === 'string' && schemaProps.inputmode) || readOption(input, 'inputmode');

  if (typeof inputmodeOverride === 'string' && inputmodeOverride) {
    inputmode = inputmodeOverride;
  }

  if (inputmode) {
    attrs.inputmode = inputmode;
  }

  let autocomplete: string | undefined;

  if (type === 'password' && key) {
    const k = String(key).toLowerCase();

    autocomplete = /confirm|_new$|new$/.test(k) ? 'new-password' : 'current-password';
  } else {
    autocomplete = AUTOCOMPLETE_BY_TYPE[type];
  }

  const autocompleteOverride =
    (typeof schemaProps.autocomplete === 'string' && schemaProps.autocomplete) || readOption(input, 'autocomplete');

  if (typeof autocompleteOverride === 'string' && autocompleteOverride) {
    autocomplete = autocompleteOverride;
  }

  if (autocomplete) {
    attrs.autocomplete = autocomplete;
  }

  return attrs;
}
