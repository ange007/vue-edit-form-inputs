import type { RegisterRule } from '../types';

/** `date`, `dateAfter` and `dateBefore`. */
export function registerDateRules(register: RegisterRule): void {
  register(
    'date',
    value => {
      if (!value) {
        return true;
      }

      const date = new Date(value);

      return !isNaN(date.getTime());
    },
    'Please enter a valid date'
  );

  register(
    'dateAfter',
    (value, params) => {
      if (!value) {
        return true;
      }

      const minDate = params?.[0];

      if (!minDate) {
        return true;
      }

      return new Date(value) > new Date(minDate);
    },
    params => `Date must be after ${params?.[0]}`
  );

  register(
    'dateBefore',
    (value, params) => {
      if (!value) {
        return true;
      }

      const maxDate = params?.[0];

      if (!maxDate) {
        return true;
      }

      return new Date(value) < new Date(maxDate);
    },
    params => `Date must be before ${params?.[0]}`
  );
}
