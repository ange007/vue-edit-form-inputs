/**
 * The schema contract: ONE place that says which keys a field schema has and where each one goes.
 *
 * Pure TypeScript (no Vue, no DOM): `normalizeFieldSchema` runs in the parser, `validateSchema`
 * and the JSON Schema are generated from the same tables, and a ratchet spec compares the tables
 * with the exported TypeScript schema types (src/types/input-types.ts), so a key cannot be
 * declared in a type and silently ignored at runtime again.
 */

/** The JSON type of a key's value. `numeric` is a number or a numeric string (PHP sends both). */
export type KeySpec = 'string' | 'number' | 'numeric' | 'boolean' | 'array' | 'object' | 'any';

/** What the keys of a type are: `key -> expected JSON type`. */
export type TypeKeys = Readonly<Record<string, KeySpec>>;

/**
 * Keys of every field and who owns them. `top` keys also reach the input component as props
 * straight from the top level of the schema (a fixed list in `inputProps.ts`); `form` keys are read
 * by the form itself (label, rules, conditions, structure ...).
 */
export const BASE_KEYS = {
  type: { owner: 'form', spec: 'string' },
  identifier: { owner: 'form', spec: 'string' },
  key: { owner: 'form', spec: 'any' },
  label: { owner: 'form', spec: 'any' },
  placeholder: { owner: 'top', spec: 'any' },
  description: { owner: 'form', spec: 'any' },
  helpText: { owner: 'top', spec: 'string' },
  value: { owner: 'top', spec: 'any' },
  default: { owner: 'form', spec: 'any' },
  required: { owner: 'form', spec: 'any' },
  disabled: { owner: 'form', spec: 'any' },
  readonly: { owner: 'form', spec: 'any' },
  visible: { owner: 'form', spec: 'any' },
  condition: { owner: 'form', spec: 'object' },
  hidden: { owner: 'form', spec: 'boolean' },
  multiLang: { owner: 'top', spec: 'boolean' },
  currentLanguage: { owner: 'top', spec: 'string' },
  availableLanguages: { owner: 'top', spec: 'array' },
  languageSelectorPosition: { owner: 'top', spec: 'string' },
  props: { owner: 'form', spec: 'object' },
  attributes: { owner: 'form', spec: 'object' },
  inputs: { owner: 'form', spec: 'array' },
  structure: { owner: 'form', spec: 'array' },
  columns: { owner: 'form', spec: 'array' },
  tabs: { owner: 'form', spec: 'array' },
  size: { owner: 'form', spec: 'any' },
  items: { owner: 'top', spec: 'any' },
  options: { owner: 'form', spec: 'any' },
  rules: { owner: 'form', spec: 'any' },
  validation: { owner: 'form', spec: 'any' },
  class: { owner: 'top', spec: 'any' },
  style: { owner: 'top', spec: 'any' },
  meta: { owner: 'form', spec: 'object' }
} as const satisfies Record<string, { owner: 'top' | 'form'; spec: KeySpec }>;

export type BaseKey = keyof typeof BASE_KEYS;

/** Keys that hold a condition on the form data (`visible`, `disabled`, ...). */
export const CONDITION_KEYS = ['visible', 'disabled', 'readonly', 'required'] as const;

/** Keys that reach every input component as props straight from the top level of the schema. */
export const TOP_LEVEL_PROP_KEYS = [
  'name',
  'placeholder',
  'disabled',
  'readonly',
  'required',
  'helpText',
  'class',
  'style',
  'value',
  'items',
  'rules',
  'conditions',
  'multiLang',
  'currentLanguage',
  'availableLanguages',
  'inputs',
  'languageSelectorPosition',
  // The server-side schema builder (SelectInput::toArray()) emits these at the schema TOP LEVEL, not under
  // `options`: universal behaviour flags (like required/disabled/readonly). Without them the adapter
  // would pick the wrong COMPONENT for a clearable select.
  'clearable',
  'multiple'
] as const;

// Keys of the type families. A key is honoured when it is listed here: the normalizer moves it from
// the top level of the schema into `options`, where the input gets it as a prop (camelCased).
// `multiple` and `clearable` are not repeated: they are top-level props already (above).
const TEXT: TypeKeys = {
  minLength: 'numeric',
  maxLength: 'numeric',
  pattern: 'string',
  autocomplete: 'string',
  mask: 'string',
  trim: 'boolean'
};
const TEXTAREA: TypeKeys = {
  rows: 'numeric',
  maxRows: 'numeric',
  noResize: 'boolean',
  autoGrow: 'boolean',
  maxLength: 'numeric',
  showCounter: 'boolean'
};
const NUMBER: TypeKeys = {
  min: 'numeric',
  max: 'numeric',
  step: 'numeric',
  precision: 'numeric',
  locale: 'string',
  currencyPrefix: 'string',
  currencySuffix: 'string'
};
const SPIN_NUMBER: TypeKeys = { min: 'numeric', max: 'numeric', step: 'numeric', precision: 'numeric' };
const RANGE: TypeKeys = { min: 'numeric', max: 'numeric', step: 'numeric' };
const SELECT: TypeKeys = {
  searchable: 'boolean',
  noOptionsText: 'string',
  searchUrl: 'string',
  searchParams: 'object',
  dataUrls: 'object',
  optionsSource: 'object',
  debounceDelay: 'numeric',
  locale: 'string',
  multi: 'boolean'
};
const CHECKBOX: TypeKeys = {
  inline: 'boolean',
  isSwitch: 'boolean',
  buttonStyle: 'boolean',
  buttonVariant: 'string',
  indeterminate: 'boolean'
};
const CHECKBOX_GROUP: TypeKeys = { inline: 'boolean', checkAll: 'boolean', locale: 'string' };
const BUTTON_TOGGLE_GROUP: TypeKeys = { vertical: 'boolean', variant: 'string', shape: 'string' };
const DATE: TypeKeys = { range: 'boolean', min: 'string', max: 'string', locale: 'string' };
const DATE_TIME: TypeKeys = { min: 'string', max: 'string' };
const TIME: TypeKeys = { min: 'string', max: 'string', step: 'numeric', locale: 'string' };
const FILE: TypeKeys = {
  accept: 'string',
  mode: 'string',
  uploadUrl: 'string',
  uploadData: 'object',
  uploadHeaders: 'object'
};
const IMAGE: TypeKeys = {
  mode: 'string',
  accept: 'string',
  uploadUrl: 'string',
  uploadData: 'object',
  uploadHeaders: 'object',
  maxSize: 'numeric',
  locale: 'string'
};
const COLOR_PALETTE: TypeKeys = {
  palette: 'array',
  useThemeColors: 'boolean',
  themeLabel: 'string',
  customLabel: 'string',
  themeTokens: 'array',
  showCustom: 'boolean'
};
const BUTTON: TypeKeys = { text: 'string' };
const NONE: TypeKeys = {};

/** The keys each leaf type honours beyond the base keys, with the JSON type of their values. */
export const SCHEMA_TYPE_KEYS: Readonly<Record<string, TypeKeys>> = {
  text: TEXT,
  email: TEXT,
  password: TEXT,
  url: TEXT,
  tel: TEXT,
  search: TEXT,
  textarea: TEXTAREA,
  number: NUMBER,
  'spin-number': SPIN_NUMBER,
  range: RANGE,
  select: SELECT,
  combobox: SELECT,
  'select-search': SELECT,
  checkbox: CHECKBOX,
  'checkbox-group': CHECKBOX_GROUP,
  radio: NONE,
  'button-toggle-group': BUTTON_TOGGLE_GROUP,
  tags: NONE,
  switch: NONE,
  date: DATE,
  month: DATE,
  week: DATE,
  'date-range': DATE,
  'date-time': DATE_TIME,
  datetime: DATE_TIME,
  'datetime-local': DATE_TIME,
  time: TIME,
  file: FILE,
  image: IMAGE,
  'image-uploader': IMAGE,
  color: NONE,
  'color-palette': COLOR_PALETTE,
  gradient: NONE,
  hidden: NONE,
  button: BUTTON,
  editor: NONE,
  'rich-text': NONE,
  code: NONE,
  map: NONE,
  custom: NONE
};

/** Keys a type has that the FORM reads (they are not moved into `options`): the `custom` field's component and listeners. */
export const SCHEMA_TYPE_FORM_KEYS: Readonly<Record<string, TypeKeys>> = {
  custom: { component: 'any', events: 'object' }
};

/** Types whose choices are a list: `options: [...]` is the same list as `items`. */
export const CHOICE_TYPES: readonly string[] = [
  'select',
  'combobox',
  'select-search',
  'radio',
  'checkbox',
  'checkbox-group',
  'button-toggle-group',
  'tags'
];

/** Spellings the parser maps to another type (`SchemaParser.normalizeSchema`). */
export const TYPE_ALIASES: Readonly<Record<string, string>> = {
  rich_text: 'rich-text',
  richtext: 'rich-text',
  'tags[]': 'tags',
  tag: 'tags',
  string: 'text'
};

/** Structure (container) types. */
export const STRUCTURE_FIELD_TYPES: readonly string[] = [
  'tabs',
  'tab',
  'columns',
  'column',
  'list',
  'compact-list',
  'accordion',
  'accordion-section',
  'section',
  'switch-section',
  'multilang-section'
];

/** Every type the form knows without a plugin. */
export const KNOWN_FIELD_TYPES: readonly string[] = Array.from(
  new Set([...Object.keys(SCHEMA_TYPE_KEYS), ...STRUCTURE_FIELD_TYPES, ...Object.keys(TYPE_ALIASES)])
);

/**
 * The field types that can hold a per-language value (`options.multi_lang`): text content (text, textarea,
 * rich-text, editor) and the links and contacts that differ per language (url, email, tel, search, tags). A
 * positive allow-list on purpose: a colour, a number, a choice, a date or a toggle is the same in every language,
 * and an upload, a map, a button, a password or a structure is not a translated value.
 *
 * ONE list, read by every layer that reads or writes a per-language value (`isMultiLangSchema` in
 * `utils/form/inputValue`: the value pick, the value write, the props, the language switch and mark,
 * `required:all`) and by `validateSchema`. `multi_lang` on any other type is ignored at runtime (a plain single
 * value, no switch, no badge) and reported by `validateSchema` (`unsupported-multi-lang`). A structure holds fields,
 * not a value; a translated block of fields is the `multilang-section`.
 */
export const MULTI_LANG_TYPES: readonly string[] = [
  'text',
  'textarea',
  'rich-text',
  'editor',
  'url',
  'email',
  'tel',
  'search',
  'tags'
];

/** Why every other type is not translated (the text of the `unsupported-multi-lang` issue). */
export const MULTI_LANG_UNSUPPORTED_REASON = 'only text content and links/contacts are translated';

/**
 * Can a field of this type be `multi_lang`? An alias is read as the type it stands for (`rich_text`), and a field
 * with no type is a text field.
 */
export function isMultiLangType(type: unknown): boolean {
  const name = typeof type === 'string' && type !== '' ? type : 'text';

  return MULTI_LANG_TYPES.includes(TYPE_ALIASES[name] || name);
}

/** Keys that hold a list of child fields (of a structure). */
export const FIELD_LIST_KEYS = ['inputs', 'structure', 'items'] as const;

const isPlainObject = (value: unknown): value is Record<string, any> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const toSnakeCase = (key: string): string => key.replace(/[A-Z]/g, ch => '_' + ch.toLowerCase());

/** The type spelled the way the parser normalizes it (lower case). */
const typeOf = (schema: Record<string, any>): string => String(schema.type || '').toLowerCase();

/**
 * Bring a field schema to the one shape the rest of the form reads. Pure, idempotent, never
 * mutates its argument: it returns the same object when there is nothing to do, a shallow copy
 * otherwise.
 *
 *  - `options: [...]` of a select-like field is its choices: they become `items`.
 *  - A key a type honours (`SCHEMA_TYPE_KEYS`) written at the top level (`min`, `maxLength`, `step`
 *    ...; snake_case too, `search_url`) is moved into `options`, where the input reads its props.
 *    The `options` bag wins when both are present.
 *  - `attributes` is `props` under its other name.
 */
export function normalizeFieldSchema<T extends Record<string, any>>(schema: T): T {
  if (!isPlainObject(schema)) {
    return schema;
  }

  const type = typeOf(schema);
  let out: Record<string, any> | null = null;
  const write = (): Record<string, any> => out || (out = { ...schema });

  if (CHOICE_TYPES.includes(type) && schema.items === undefined && Array.isArray(schema.options)) {
    write().items = schema.options;
  }

  const keys = SCHEMA_TYPE_KEYS[type];

  if (keys) {
    const bag = isPlainObject(schema.options) ? schema.options : null;
    let moved: Record<string, any> | null = null;

    for (const key of Object.keys(keys)) {
      const snake = toSnakeCase(key);
      const top = schema[key] !== undefined ? schema[key] : schema[snake];

      if (top === undefined || (bag && (bag[key] !== undefined || bag[snake] !== undefined))) {
        continue;
      }

      (moved || (moved = {}))[key] = top;
    }

    if (moved) {
      write().options = { ...(bag || {}), ...moved };
    }
  }

  if (schema.props === undefined && isPlainObject(schema.attributes)) {
    write().props = schema.attributes;
  }

  return (out || schema) as T;
}

/** Whether a value has the JSON type a key declares (`undefined` and `null` are "not set": they pass). */
export function matchesKeySpec(spec: KeySpec, value: unknown): boolean {
  if (value === undefined || value === null) {
    return true;
  }

  switch (spec) {
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number';
    case 'numeric':
      return (
        typeof value === 'number' || (typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value)))
      );
    case 'boolean':
      return typeof value === 'boolean';
    case 'array':
      return Array.isArray(value);
    case 'object':
      return isPlainObject(value);
    default:
      return true;
  }
}

export { isPlainObject };
