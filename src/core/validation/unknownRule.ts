/**
 * The dev warning for an unknown rule name. The shared Logger is off by default, so a typo
 * (`requred`) would pass in silence; this goes to the console, once per name (the caller
 * dedupes), and never in a production build.
 */
export function warnUnknownRule(name: string): void {
  // eslint-disable-next-line no-console
  console.warn(
    "[vue-edit-form-inputs] Unknown validation rule '" +
      name +
      "': it is skipped (the value passes). " +
      "Fix the name, register the rule (the `rules` prop), or set validation.unknownRule to 'error' | 'ignore'."
  );
}
