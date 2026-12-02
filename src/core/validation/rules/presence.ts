import type { RegisterRule } from '../types';
import { getRequiredRuleOptions, isEmptyValue, isValueRequired, missingLanguages } from '../helpers';

/**
 * Email shape check: local@domain.tld where the final dot-label is 2+ chars
 * (a single-character TLD is rejected). Named so the `email` rule reads as a
 * policy rather than an inline expression.
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** `required`, length bounds, `email` and `numeric`. */
export function registerPresenceRules(register: RegisterRule): void {
  // A multilang value is an object ({ en: '', uk: '' }), so the string/array
  // checks alone let an entirely untranslated object pass — objects go through
  // isValueRequired, which also honours requiredAllLanguages/languages from the
  // rule params or the input's own schema options.
  register(
    'required',
    (value, params, _formData, ctx) => {
      const options = getRequiredRuleOptions(params, ctx);
      const filled = isValueRequired(value, options);

      if (!filled && ctx && ctx.addMessageDetail) {
        // "This field is required (RU)": the user typing in EN sees a filled field and needs to know why.
        const missing = missingLanguages(value, options);

        if (missing.length > 0) {
          ctx.addMessageDetail(missing.map(lang => lang.toUpperCase()).join(', '));
        }
      }

      return filled;
    },
    'This field is required'
  );

  register(
    'minLength',
    (value, params) => {
      const minLength = params?.[0] || 0;

      if (isEmptyValue(value)) {
        return true;
      } // Skip empty values (use `required` to forbid empties)

      return String(value).length >= minLength;
    },
    params => `Minimum length is ${params?.[0] || 0} characters`
  );

  register(
    'maxLength',
    (value, params) => {
      const maxLength = params?.[0] || Infinity;

      if (isEmptyValue(value)) {
        return true;
      }

      return String(value).length <= maxLength;
    },
    params => `Maximum length is ${params?.[0] || 0} characters`
  );

  register(
    'email',
    value => {
      if (!value) {
        return true;
      }

      return EMAIL_REGEX.test(String(value));
    },
    'Please enter a valid email address'
  );

  register(
    'numeric',
    value => {
      if (isEmptyValue(value)) {
        return true;
      }

      return !isNaN(Number(value));
    },
    'This field must be a number'
  );
}
