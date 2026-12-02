/**
 * One grammar for Laravel-style validation rule strings.
 *
 * The server-side schema builder (`implode(',', $this->rules)`) joins rules
 * with a COMMA; hand-written schemas use Laravel's PIPE. Both delimiters separate rules
 * at the top level. A comma is ALSO the separator of a rule's own parameters
 * (`between:1,10`, `required_if:a,x`, `in:a,b,c`), so after a rule that has parameters a
 * comma-token continues the parameter list when it has no `:` of its own and is not the
 * name of a known rule: `required,between:1,10,email` is `required`, `between(1,10)`,
 * `email`. `|` and a newline always end a rule. A caller that registers its own rules
 * passes `isKnownRule` so `in:a,b,my_rule` ends the list at `my_rule`.
 *
 * `regex:` / `not_regex:` take everything after `:` VERBATIM up to the rule's last
 * `/` — the pattern may contain `|`, `,`, and even `/` (negation sets like `[^/]`).
 * Splitting such a pattern into "params" produces garbage rules, so the pattern is
 * a single, unsplit parameter.
 *
 * Params are kept as strings on purpose: `min`/`max` count characters for strings
 * and the engine's own magnitude validators coerce with `Number(limit)`, so string
 * params validate correctly for both types.
 */

/**
 * An inline function rule of a schema: `(value, ctx) => true | string | Promise<true | string>`.
 * `true` is valid; a string is the failure message; any other falsy result is a failure with the
 * default message. `ctx` is the rule context (`formData`, `inputSchema`, ...).
 */
export type InlineRuleFunction = (
  value: any,
  ctx: any
) => boolean | string | null | undefined | Promise<boolean | string | null | undefined>;

export interface ParsedRule {
  name: string;
  params: Array<string | number | boolean | null | undefined>;
  message?: string;
  /** Set for an inline function rule (`name` is then `__inline_<n>`). */
  validator?: InlineRuleFunction;
}

/** A rule object as it arrives in a schema, before `parseRules` normalizes it. */
export interface RuleObject {
  name: string;
  params?: Array<string | number | boolean | null | undefined> | string | number | boolean | null;
  message?: string;
}

/**
 * Every shape `parseRules` accepts: a joined rule string (`'required,email'`),
 * a single object rule, or an array mixing both.
 *
 * An array slot is the union below widened with `unknown`: the parser silently
 * skips entries it cannot use (numbers, nulls, objects without a `name`), so a
 * schema carrying one must stay assignable instead of being rejected here.
 */
export type RuleInput =
  | string
  | RuleObject
  | InlineRuleFunction
  | ReadonlyArray<string | RuleObject | InlineRuleFunction | unknown>
  | null
  | undefined;

export interface ParseRulesOptions {
  /**
   * Is this a rule name (built-in or registered)? Decides whether a bare comma-token starts a new rule or
   * continues the parameters of the previous one. Default: the names of the built-in rules.
   */
  isKnownRule?: (name: string) => boolean;
}

/** Names of the built-in rules (and their aliases): the default for `ParseRulesOptions.isKnownRule`. */
export const BUILTIN_RULE_NAMES: ReadonlySet<string> = new Set([
  'required',
  'required_if',
  'required_unless',
  'email',
  'numeric',
  'min',
  'max',
  'between',
  'minLength',
  'maxLength',
  'min_length',
  'max_length',
  'pattern',
  'regex',
  'not_regex',
  'alpha',
  'alphaNum',
  'alpha_num',
  'url',
  'array',
  'date',
  'dateAfter',
  'dateBefore',
  'before',
  'after',
  'confirmed',
  'same',
  'different'
]);

let inlineRuleCounter = 0;

/**
 * A rule object is recognized by its non-empty string `name`. Anything else in
 * the array is skipped, so the guard is the whole contract for object entries.
 */
function isRuleObject(item: unknown): item is RuleObject {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof (item as RuleObject).name === 'string' &&
    (item as RuleObject).name.trim() !== ''
  );
}

/** Rule names whose whole tail after `:` is one verbatim parameter. */
const VERBATIM_PARAM_RULES = new Set(['regex', 'not_regex', 'pattern']);

/**
 * Split a rule string on top-level `|`, `,` and newlines, without splitting
 * inside a `regex:`/`not_regex:`/`pattern:` literal. The pattern runs from its
 * opening `/` to the last `/` of the rule — a `/` inside a negation set
 * (`[^/]`) does not close it.
 */
export function splitRuleString(input: string, options: ParseRulesOptions = {}): string[] {
  if (input === '') {
    return [];
  }

  const out: string[] = [];
  let current = '';
  let inPattern = false;
  // The pattern's closing slash is its LAST slash: one backward scan instead of
  // re-scanning the remainder of the string at every character of a pattern.
  const lastSlashIdx = input.lastIndexOf('/');

  const isKnown = options.isKnownRule || ((n: string) => BUILTIN_RULE_NAMES.has(n));

  const flush = (): void => {
    if (current.trim() !== '') {
      out.push(current.trim());
    }

    current = '';
  };

  // Does the comma at `i` continue the parameter list of the rule being read? It does when that
  // rule has parameters and the next token is a bare word that names no known rule.
  const continuesParams = (i: number): boolean => {
    const rule = current.trim();
    const colon = rule.indexOf(':');

    if (colon === -1 || VERBATIM_PARAM_RULES.has(rule.slice(0, colon).trim())) {
      return false;
    }

    let end = i + 1;

    while (end < input.length && input[end] !== ',' && input[end] !== '|' && input[end] !== '\n') {
      end++;
    }

    const next = input.slice(i + 1, end).trim();

    return next !== '' && !next.includes(':') && !isKnown(next);
  };

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (inPattern) {
      current += ch;

      // The literal ends at the rule's last '/' (deliberately NOT the first one,
      // so negation sets like [^/] stay inside the pattern). If the string runs
      // out first, the token stays whole and the final flush emits it opaque.
      if (ch === '/' && i === lastSlashIdx) {
        inPattern = false;
      }

      continue;
    }

    const name = current.trim();

    if (ch === ':' && VERBATIM_PARAM_RULES.has(name)) {
      inPattern = true;
      current += ch;

      continue;
    }

    if (ch === ',' && continuesParams(i)) {
      current += ch;

      continue;
    }

    if (ch === '|' || ch === ',' || ch === '\n') {
      flush();

      continue;
    }

    current += ch;
  }

  flush();

  return out;
}

function parseSingleRule(rule: string): ParsedRule {
  const trimmed = rule.trim();

  if (trimmed === '') {
    return { name: '', params: [] };
  }

  const colonIdx = trimmed.indexOf(':');

  if (colonIdx === -1) {
    return { name: trimmed, params: [] };
  }

  const name = trimmed.slice(0, colonIdx).trim();
  const rawParams = trimmed.slice(colonIdx + 1);

  if (VERBATIM_PARAM_RULES.has(name)) {
    return { name, params: rawParams === '' ? [] : [rawParams] };
  }

  const params = rawParams
    .split(',')
    .map(p => p.trim())
    .filter(p => p !== '');

  return { name, params };
}

/**
 * Normalize any accepted `rules` shape into `ParsedRule[]`:
 * a rule string (`'required,email'` / `'required|email'`), an array of strings,
 * or an array of `{ name, params, message }` objects. Object rules keep their
 * `message`; nothing is flattened to a string on the way out.
 *
 * The declared `RuleInput` is the documented contract; the runtime still skips
 * anything else (numbers, nulls, rule objects without a usable `name`) rather
 * than throwing, because server schemas reach this through loosely typed JSON.
 */
export function parseRules(rules: RuleInput, options: ParseRulesOptions = {}): ParsedRule[] {
  if (rules === null || rules === undefined || rules === '') {
    return [];
  }

  const fragments: string[] = [];
  const objects: ParsedRule[] = [];

  const items: unknown[] = Array.isArray(rules) ? rules : [rules];

  for (const item of items) {
    if (typeof item === 'string') {
      fragments.push(item);

      continue;
    }

    if (typeof item === 'function') {
      objects.push({ name: `__inline_${++inlineRuleCounter}`, params: [], validator: item as InlineRuleFunction });

      continue;
    }

    if (isRuleObject(item)) {
      const params = Array.isArray(item.params)
        ? item.params
        : item.params === undefined || item.params === null
          ? []
          : [item.params];

      const objectRule: ParsedRule = {
        name: item.name.trim(),
        params
      };

      if (typeof item.message === 'string') {
        objectRule.message = item.message;
      }

      // An already-parsed inline function rule (a second pass over `validation`) keeps its function.
      if (typeof (item as ParsedRule).validator === 'function') {
        objectRule.validator = (item as ParsedRule).validator;
      }

      objects.push(objectRule);

      continue;
    }

    // Anything else (numbers, nulls, rule objects without a name) is skipped.
  }

  const parsed: ParsedRule[] = [];

  for (const fragment of fragments) {
    for (const rule of splitRuleString(fragment, options)) {
      const single = parseSingleRule(rule);

      if (single.name !== '') {
        parsed.push(single);
      }
    }
  }

  return parsed.concat(objects);
}

export function parseRuleNames(rules: RuleInput): string[] {
  return parseRules(rules).map(rule => rule.name);
}

/** True only when a rule named exactly `required` is present (`required_if` & co. don't count). */
export function hasRequiredRule(rules: RuleInput): boolean {
  return parseRuleNames(rules).includes('required');
}
