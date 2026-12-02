import type { RuleContext } from './types';
import { isMultiLangType } from '../../schema/contract';

/**
 * True only for genuinely "empty" input (null/undefined/empty-string/empty-array).
 * Critically distinguishes these from the falsy-but-valid value `0`, so numeric
 * validators (min/max/numeric) correctly reject e.g. `0` under `min:5` instead of
 * short-circuiting to valid on any falsy value.
 * Plain objects are empty only when they have no keys or every value is empty
 * (recursively) — `{ en: '', uk: '' }` / `{}` count as nothing filled.
 */
export function isEmptyValue(value: any): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === 'string') {
    // A whitespace-only string counts as empty, so min/max/numeric skip it.
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (isPlainObject(value)) {
    const keys = Object.keys(value);

    if (keys.length === 0) {
      return true;
    }

    return keys.every(key => isEmptyValue(value[key]));
  }

  return false;
}

// Only objects whose built-in Symbol.toStringTag is the plain '[object Object]'
// count as plain — this excludes File/Date/Blob/Error/Map and any class that
// sets its own tag. A File has zero OWN enumerable keys but is a filled value,
// so it must never count as empty. Arbitrary class instances WITHOUT a custom
// tag still read '[object Object]' and are treated as plain objects.
export function isPlainObject(value: any): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return Object.prototype.toString.call(value) === '[object Object]';
}

/** Input types whose values are numbers, so `min`/`max` must not count characters. */
const NUMERIC_INPUT_TYPES = new Set(['number', 'spin-number', 'range']);

/**
 * True when the validated field holds a number, either by its schema type or by
 * an explicit numberFormat option. Lets `min`/`max`/`between` compare the VALUE
 * instead of the character length for such fields.
 */
export function fieldIsNumeric(ctx?: RuleContext): boolean {
  if (!ctx) {
    return false;
  }

  const schemaType = ctx.inputSchema && ctx.inputSchema.type;

  if (typeof schemaType === 'string' && NUMERIC_INPUT_TYPES.has(schemaType)) {
    return true;
  }

  const options: any = ctx.options || (ctx.inputSchema && (ctx.inputSchema as any).options) || null;

  return !!(options && options.numberFormat);
}

/**
 * The magnitude a size rule (`min`/`max`/`between`) measures, per Laravel
 * semantics: a string value counts its characters, while a number (or a field
 * carrying a numeric rule) compares its numeric value. Returns null when the
 * value has no meaningful magnitude so the caller can skip the check.
 */
export function valueMagnitude(value: any, hasNumericRule: boolean): number | null {
  if (typeof value === 'number' && !Number.isNaN(value)) {
    return value;
  }

  if (typeof value === 'string') {
    if (hasNumericRule && value.trim() !== '' && !Number.isNaN(Number(value))) {
      return Number(value);
    }

    return value.length;
  }

  if (typeof value === 'boolean') {
    return Number(value);
  }

  if (Array.isArray(value)) {
    return value.length;
  }

  return null;
}

export interface RequiredRuleOptions {
  /** Require EVERY configured language slot to be non-empty (multilang objects). */
  requiredAllLanguages?: boolean;
  /** Configured languages to check (array, or comma-/JSON-separated string). */
  languages?: string[] | string;
}

export function parseLanguagesList(raw: any): string[] | null {
  if (Array.isArray(raw)) {
    const langs = raw.filter((l: any) => l != null && String(l).trim() !== '').map((l: any) => String(l).trim());

    return langs.length > 0 ? langs : null;
  }

  if (typeof raw === 'string') {
    const trimmed = raw.trim();

    if (trimmed !== '') {
      try {
        const parsed = JSON.parse(trimmed);

        if (Array.isArray(parsed)) {
          return parseLanguagesList(parsed);
        }
      } catch {
        /* not a JSON array — fall through to comma split */
      }

      const langs = trimmed
        .split(',')
        .map(s => s.trim())
        .filter(s => s !== '');

      if (langs.length > 0) {
        return langs;
      }
    }
  }

  return null;
}

/** One multilang slot counts as filled when its value is non-empty (strings are trimmed). */
export function isValueSlotFilled(value: any): boolean {
  return typeof value === 'string' ? value.trim() !== '' : !isEmptyValue(value);
}

/**
 * Core of the `required` rule, also exported for direct unit testing.
 * A plain object is filled when at least one of its values is non-empty
 * (`{ en: '', uk: 'title' }` passes) unless `requiredAllLanguages` demands
 * every configured language (`languages`, else every key of the object).
 * Non-plain objects (File, Date, Blob, class instances) are always filled.
 */
export function isValueRequired(value: any, options: RequiredRuleOptions = {}): boolean {
  if (value === null || value === undefined) {
    return false;
  }

  if (typeof value === 'string') {
    return value.trim().length > 0;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  if (!isPlainObject(value)) {
    return true;
  }

  const keys = Object.keys(value);

  if (keys.length === 0) {
    return false;
  }

  const anyFilled = keys.some(key => isValueSlotFilled(value[key]));

  if (!anyFilled) {
    return false;
  }

  if (!options.requiredAllLanguages) {
    return true;
  }

  const configured = parseLanguagesList(options.languages);
  const targets = configured && configured.length > 0 ? configured : keys;

  return targets.every(key => isValueSlotFilled(value[key]));
}

/** requiredAllLanguages/languages carried by the input's own schema options. */
function requiredOptionsFromInput(ctx?: RuleContext): RequiredRuleOptions {
  const options: RequiredRuleOptions = {};
  const inputOptions: any = (ctx && ctx.options) || null;

  if (!inputOptions) {
    return options;
  }

  // JSON-sourced schemas commonly carry the string form 'true', same as
  // the rule-param check below — accept both.
  if (inputOptions.requiredAllLanguages === true || inputOptions.requiredAllLanguages === 'true') {
    options.requiredAllLanguages = true;
  }

  const langs = parseLanguagesList(inputOptions.availableLanguages) || parseLanguagesList(inputOptions.languages);

  if (langs) {
    options.languages = langs;
  }

  return options;
}

/**
 * Resolve requiredAllLanguages/languages for the `required` rule: rule params
 * (e.g. `required:all` or `required:en,uk`) win over the input's own schema
 * options (`requiredAllLanguages`, `availableLanguages` / `languages`).
 */
export function getRequiredRuleOptions(params: any[] | undefined, ctx?: RuleContext): RequiredRuleOptions {
  // Only a translatable type (MULTI_LANG_TYPES) has languages to require: `required:all` on a colour, a number,
  // a gradient... checks the value as it is. A field with no known type is judged by its options.
  const schemaType = ctx && ctx.inputSchema ? ctx.inputSchema.type : undefined;

  if (schemaType && !isMultiLangType(schemaType)) {
    return {};
  }

  const options = requiredOptionsFromInput(ctx);
  // The form's languages are the fallback: the rule params and the input's own options win.
  const formLangs = ctx && Array.isArray(ctx.langList) && ctx.langList.length > 0 ? ctx.langList : null;
  const ownLanguages = !!options.languages;

  if (formLangs && !ownLanguages) {
    options.languages = formLangs;
  }

  if (params) {
    for (const p of params) {
      if (typeof p === 'boolean') {
        if (p) {
          options.requiredAllLanguages = true;
        }

        continue;
      }

      if (typeof p === 'string') {
        const t = p.trim();

        if (t === 'all') {
          options.requiredAllLanguages = true;
          continue;
        }

        const langs = parseLanguagesList(t);

        if (langs) {
          options.languages = langs;
        }
      }
    }
  }

  return options;
}

/**
 * The language slots a multilang object lacks when `required:all` is on (the ones the message names):
 * the configured languages (else the object's own keys) whose value is empty. Empty for a value that
 * is not a plain object or when `requiredAllLanguages` is off.
 */
export function missingLanguages(value: any, options: RequiredRuleOptions = {}): string[] {
  if (!options.requiredAllLanguages || !isPlainObject(value)) {
    return [];
  }

  const configured = parseLanguagesList(options.languages);
  const targets = configured && configured.length > 0 ? configured : Object.keys(value);

  return targets.filter(key => !isValueSlotFilled(value[key]));
}
