/**
 * `validateSchema(schema)`: is this a schema the form can render? Pure TypeScript, no dependencies,
 * no Vue: it runs in a build script, a test, a backend CI step, or in the form itself (a dev-mode
 * warning). The checks come from the same tables as the normalizer and `schema.json`
 * (src/schema/contract.ts).
 *
 * It reports what would be silently wrong at runtime: an unknown `type`, a duplicate `key`, a rule
 * that is not a rule, `options`/`items` of the wrong shape, a condition that does not parse, a key
 * whose value has the wrong JSON type. Keys no type declares are NOT reported: servers and plugins
 * add their own.
 */
import {
  CHOICE_TYPES,
  CONDITION_KEYS,
  FIELD_LIST_KEYS,
  KNOWN_FIELD_TYPES,
  SCHEMA_TYPE_FORM_KEYS,
  SCHEMA_TYPE_KEYS,
  matchesKeySpec,
  isPlainObject,
  isMultiLangType,
  MULTI_LANG_UNSUPPORTED_REASON
} from './contract';
import { parseRules } from '../core/ruleParser';
import { checkExpression } from '../utils/expressionEval';

export type SchemaIssueCode =
  | 'not-array'
  | 'not-object'
  | 'missing-type'
  | 'unknown-type'
  | 'invalid-key'
  | 'duplicate-key'
  | 'malformed-rule'
  | 'unknown-rule'
  | 'invalid-options'
  | 'invalid-items'
  | 'invalid-condition'
  | 'wrong-type'
  | 'missing-component'
  | 'unsupported-multi-lang';

export interface SchemaIssue {
  /** Where: `[2].inputs[0].options` (an empty string is the schema itself). */
  path: string;
  message: string;
  code: SchemaIssueCode;
}

export interface SchemaValidationResult {
  valid: boolean;
  errors: SchemaIssue[];
}

export interface ValidateSchemaOptions {
  /** Types that are known besides the built-in ones (a plugin or a registry the host extended). */
  types?: readonly string[];
  /** Names of the rules that exist (`new ValidationEngine().getRules()` plus the host's); unknown rule names are reported when given. */
  rules?: readonly string[];
}

// Containers whose own `key` opens a data namespace of its own (a list row, a keyed section).
const ROW_TYPES = ['list', 'compact-list'];

const describe = (value: unknown): string => {
  if (value === null) {
    return 'null';
  }

  return Array.isArray(value) ? 'an array' : typeof value;
};

class Collector {
  readonly errors: SchemaIssue[] = [];

  add(path: string, code: SchemaIssueCode, message: string): void {
    this.errors.push({ path, message, code });
  }
}

function checkChoice(entry: unknown, path: string, out: Collector): void {
  if (entry === null || typeof entry === 'string' || typeof entry === 'number' || typeof entry === 'boolean') {
    return;
  }

  if (!isPlainObject(entry)) {
    out.add(path, 'invalid-items', `a choice is a value or an object { value, label }, got ${describe(entry)}`);

    return;
  }

  if (!('value' in entry)) {
    out.add(path, 'invalid-items', 'a choice object needs a "value"');
  }

  for (const labelKey of ['label', 'text']) {
    const label = entry[labelKey];

    if (
      label !== undefined &&
      label !== null &&
      typeof label !== 'string' &&
      typeof label !== 'number' &&
      !isPlainObject(label)
    ) {
      out.add(
        `${path}.${labelKey}`,
        'invalid-items',
        `"${labelKey}" is a string or a { locale: string } map, got ${describe(label)}`
      );
    }
  }
}

function checkChoiceList(
  value: unknown,
  path: string,
  out: Collector,
  code: 'invalid-items' | 'invalid-options',
  allowObject: boolean
): void {
  if (Array.isArray(value)) {
    value.forEach((entry, i) => checkChoice(entry, `${path}[${i}]`, out));

    return;
  }

  if (allowObject && isPlainObject(value)) {
    return;
  }

  out.add(
    path,
    code,
    `expected ${allowObject ? 'an array of choices or an object' : 'an array of choices'}, got ${describe(value)}`
  );
}

function checkRules(value: unknown, path: string, out: Collector, known: ReadonlySet<string> | null): void {
  if (value === undefined || value === null || value === '') {
    return;
  }

  const entries: unknown[] = Array.isArray(value) ? value : [value];

  if (!Array.isArray(value) && typeof value !== 'string' && typeof value !== 'function' && !isPlainObject(value)) {
    out.add(
      path,
      'malformed-rule',
      `rules are a string, a function, a rule object or an array of them, got ${describe(value)}`
    );

    return;
  }

  entries.forEach((entry, i) => {
    const at = Array.isArray(value) ? `${path}[${i}]` : path;

    if (typeof entry === 'function') {
      return;
    }

    if (typeof entry === 'string') {
      if (entry.trim() === '') {
        out.add(at, 'malformed-rule', 'an empty rule string');

        return;
      }

      if (known) {
        for (const rule of parseRules(entry, { isKnownRule: name => known.has(name) })) {
          if (!known.has(rule.name)) {
            out.add(at, 'unknown-rule', `unknown rule "${rule.name}"`);
          }
        }
      }

      return;
    }

    if (isPlainObject(entry)) {
      if (typeof entry.name !== 'string' || entry.name.trim() === '') {
        out.add(at, 'malformed-rule', 'a rule object needs a "name" string');

        return;
      }

      if (entry.message !== undefined && typeof entry.message !== 'string') {
        out.add(`${at}.message`, 'malformed-rule', `"message" is a string, got ${describe(entry.message)}`);
      }

      if (known && typeof entry.validator !== 'function' && !known.has(entry.name.trim())) {
        out.add(at, 'unknown-rule', `unknown rule "${entry.name}"`);
      }

      return;
    }

    out.add(
      at,
      'malformed-rule',
      `a rule is a string, a function or an object { name, params?, message? }, got ${describe(entry)}`
    );
  });
}

function checkCondition(value: unknown, path: string, out: Collector): void {
  if (value === undefined || value === null || typeof value === 'boolean' || typeof value === 'function') {
    return;
  }

  if (typeof value === 'string') {
    const problem = value.trim() === '' ? null : checkExpression(value);

    if (problem) {
      out.add(path, 'invalid-condition', `the expression "${value}" does not parse: ${problem}`);
    }

    return;
  }

  if (!isPlainObject(value)) {
    out.add(
      path,
      'invalid-condition',
      `a condition is a boolean, an expression string, a rule map or a function, got ${describe(value)}`
    );
  }
}

function checkKeys(type: string, bag: Record<string, any>, path: string, out: Collector): void {
  const table = { ...(SCHEMA_TYPE_KEYS[type] || {}), ...(SCHEMA_TYPE_FORM_KEYS[type] || {}) };

  for (const [key, spec] of Object.entries(table)) {
    if (!matchesKeySpec(spec, bag[key])) {
      out.add(
        `${path}.${key}`,
        'wrong-type',
        `"${key}" of a ${type} field is ${spec === 'numeric' ? 'a number' : `a ${spec}`}, got ${describe(bag[key])}`
      );
    }
  }
}

// `multi_lang` on a type outside the allow-list (MULTI_LANG_TYPES): the form ignores the flag, so it is a mistake.
function checkMultiLang(
  type: string,
  field: Record<string, any>,
  options: Record<string, any> | null,
  path: string,
  out: Collector
): void {
  if (!type || isMultiLangType(type)) {
    return;
  }

  const at =
    field.multiLang === true
      ? `${path}.multiLang`
      : options && options.multi_lang === true
        ? `${path}.options.multi_lang`
        : options && options.multiLang === true
          ? `${path}.options.multiLang`
          : null;

  if (at) {
    out.add(at, 'unsupported-multi-lang', `a ${type} field cannot be multi_lang (${MULTI_LANG_UNSUPPORTED_REASON})`);
  }
}

interface Walk {
  out: Collector;
  known: ReadonlySet<string>;
  rules: ReadonlySet<string> | null;
}

function walkFields(fields: unknown, path: string, scope: Set<string>, walk: Walk): void {
  const { out } = walk;

  if (!Array.isArray(fields)) {
    out.add(path, 'not-array', `fields are an array, got ${describe(fields)}`);

    return;
  }

  fields.forEach((field, i) => walkField(field, `${path}[${i}]`, scope, walk));
}

// The children of a structure: fields under `inputs` / `structure` / `items`, a column or tab that holds
// its own list, and the older `columns: [[field]]` / `tabs: [{ structure }]` forms.
function walkChildren(field: Record<string, any>, type: string, path: string, scope: Set<string>, walk: Walk): void {
  for (const listKey of FIELD_LIST_KEYS) {
    const list = field[listKey];

    if (
      list === undefined ||
      list === null ||
      (listKey === 'items' && (type in SCHEMA_TYPE_KEYS || !Array.isArray(list)))
    ) {
      continue;
    }

    walkFields(list, `${path}.${listKey}`, scope, walk);
  }

  for (const groupKey of ['columns', 'tabs']) {
    const groups = field[groupKey];

    if (!Array.isArray(groups)) {
      continue;
    }

    groups.forEach((group, i) => {
      const at = `${path}.${groupKey}[${i}]`;

      if (Array.isArray(group)) {
        walkFields(group, at, scope, walk);
      } else if (isPlainObject(group)) {
        if ('type' in group) {
          walkField(group, at, scope, walk);
        } else {
          walkChildren(group, 'tab', at, scope, walk);
        }
      }
    });
  }
}

function walkField(field: unknown, path: string, scope: Set<string>, walk: Walk): void {
  const { out } = walk;

  if (!isPlainObject(field)) {
    out.add(path, 'not-object', `a field is an object, got ${describe(field)}`);

    return;
  }

  const rawType = field.type !== undefined && field.type !== null ? field.type : field.identifier;
  const type = typeof rawType === 'string' ? rawType.trim().toLowerCase() : '';

  if (rawType === undefined || rawType === null || rawType === '') {
    out.add(`${path}.type`, 'missing-type', 'the field has no "type"');
  } else if (typeof rawType !== 'string') {
    out.add(`${path}.type`, 'unknown-type', `"type" is a string, got ${describe(rawType)}`);
  } else if (!walk.known.has(type)) {
    out.add(`${path}.type`, 'unknown-type', `unknown type "${rawType}"`);
  }

  const key = field.key;
  const hasKey = key !== undefined && key !== null && key !== '';

  if (hasKey) {
    if (typeof key !== 'string' && typeof key !== 'number') {
      out.add(`${path}.key`, 'invalid-key', `"key" is a string or a number, got ${describe(key)}`);
    } else if (scope.has(String(key))) {
      out.add(`${path}.key`, 'duplicate-key', `duplicate key "${key}"`);
    } else {
      scope.add(String(key));
    }
  }

  const options = isPlainObject(field.options) ? field.options : null;
  const isChoice = CHOICE_TYPES.includes(type);

  if (field.items !== undefined && field.items !== null && type in SCHEMA_TYPE_KEYS) {
    if (isChoice) {
      checkChoiceList(field.items, `${path}.items`, out, 'invalid-items', true);
    }
  }

  if (field.options !== undefined && field.options !== null) {
    if (isChoice) {
      checkChoiceList(field.options, `${path}.options`, out, 'invalid-options', true);
    } else if (!options) {
      out.add(
        `${path}.options`,
        'invalid-options',
        `"options" of a ${type || 'field'} field is an object of component settings, got ${describe(field.options)}`
      );
    }
  }

  if (type === 'custom' && !field.component) {
    out.add(`${path}.component`, 'missing-component', 'a custom field needs a "component"');
  }

  checkKeys(type, field, path, out);

  if (options) {
    checkKeys(type, options, `${path}.options`, out);
  }

  checkMultiLang(type, field, options, path, out);

  for (const conditionKey of CONDITION_KEYS) {
    checkCondition(field[conditionKey], `${path}.${conditionKey}`, out);
    checkCondition(options ? options[conditionKey] : undefined, `${path}.options.${conditionKey}`, out);
  }

  checkRules(field.rules, `${path}.rules`, out, walk.rules);
  checkRules(field.validation, `${path}.validation`, out, walk.rules);

  // A list row, and a container with a key of its own, hold their fields in a namespace of their own.
  const childScope = ROW_TYPES.includes(type) || (hasKey && !(type in SCHEMA_TYPE_KEYS)) ? new Set<string>() : scope;

  walkChildren(field, type, path, childScope, walk);
}

/**
 * Check a schema (the `schema` prop of the form, an array of fields). Returns every problem found,
 * with its path; `valid` is true when there is none. It never throws and never mutates.
 */
export function validateSchema(schema: unknown, options: ValidateSchemaOptions = {}): SchemaValidationResult {
  const out = new Collector();
  const known = new Set<string>([...KNOWN_FIELD_TYPES, ...(options.types || [])].map(t => t.toLowerCase()));
  const rules = options.rules ? new Set<string>(options.rules) : null;

  if (!Array.isArray(schema)) {
    out.add('', 'not-array', `a schema is an array of fields, got ${describe(schema)}`);
  } else {
    walkFields(schema, '', new Set<string>(), { out, known, rules });
  }

  return { valid: out.errors.length === 0, errors: out.errors };
}
