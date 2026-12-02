import type { RegisterRule } from '../types';

/** `pattern`, `array`, `alpha`, `alphaNum` and `url` — value-shape rules. */
export function registerFormatRules(register: RegisterRule): void {
  // Laravel `array`: the value is a list (a structure such as List). Absent values are left to
  // `required`; combine with min/max/between, which count the items of an array.
  register(
    'array',
    value => value === undefined || value === null || value === '' || Array.isArray(value),
    'This field must be a list'
  );

  register(
    'pattern',
    (value, params) => {
      if (!value) {
        return true;
      }

      const pattern = params?.[0];

      if (!pattern) {
        return true;
      }

      const regex = new RegExp(pattern);

      return regex.test(String(value));
    },
    'This field format is invalid'
  );

  // Letters only. Deliberately Unicode-aware (`\p{L}` with `u`): names such as
  // 'Петренко', 'José' or 'İstanbul' must pass. `alphaNum` below is intentionally
  // narrower — ASCII alphanumerics only — because its name mirrors the ASCII
  // set and it is used as a conservative "safe for identifiers" check.
  register(
    'alpha',
    value => {
      if (!value) {
        return true;
      }

      return /^\p{L}+$/u.test(String(value));
    },
    'This field may only contain letters'
  );

  // Letters and numbers (ASCII only, by design — see the `alpha` comment above).
  register(
    'alphaNum',
    value => {
      if (!value) {
        return true;
      }

      return /^[a-zA-Z0-9]+$/.test(String(value));
    },
    'This field may only contain letters and numbers'
  );

  register(
    'url',
    value => {
      if (!value) {
        return true;
      }

      try {
        new URL(String(value));

        return true;
      } catch {
        return false;
      }
    },
    'Please enter a valid URL'
  );
}
