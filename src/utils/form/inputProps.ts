import { evalCondition, type ConditionCtx } from '../../schema/conditions';
import { TOP_LEVEL_PROP_KEYS } from '../../schema/contract';
import { FLAG_KEYS } from './inputConditions';
import { isTranslatableField, languageFor, fieldLanguageCodes, type LangCtx } from './inputValue';

// The keys that reach every input component as props straight from the top level of the schema: one list, in
// the schema contract (src/schema/contract.ts), where the reason for `clearable` / `multiple` is written down.
export const UNIVERSAL_TOP_LEVEL_KEYS = TOP_LEVEL_PROP_KEYS;

// snake_case schema keys to camelCase props (data_urls -> dataUrls)
export function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, char: string) => char.toUpperCase());
}

export interface GetInputPropsCtx extends LangCtx {
  /** The form data the conditions of `disabled` / `readonly` / `required` are evaluated against. */
  conditions?: ConditionCtx;
}

/**
 * 3-tier schema separation:
 *   1. Top-level UNIVERSAL keys → spread as Vue component props (whitelist)
 *   2. schema.options.* → spread as Vue component props (snake_case → camelCase)
 *   3. schema.props (object) → passed as `htmlAttrs` for v-bind passthrough
 *      on inner native HTML elements
 *
 * Top-level NON-universal keys are IGNORED — plugin/component-specific
 * config must live under schema.options.*.
 */
/**
 * `type` in the schema is the HTML type only for the text and date families; for the rest it is the
 * field kind ('switch', 'select', ...). Passing it on would leak into the markup (`<input type="switch">`),
 * so only the families that read the HTML type get the `type` prop.
 */
const HTML_TYPE_INPUTS = [
  'text',
  'password',
  'email',
  'url',
  'tel',
  'search',
  'number',
  'date',
  'date-time',
  'date-range',
  'datetime',
  'month',
  'week'
];

export function getInputProps(input: any, ctx: GetInputPropsCtx): Record<string, any> {
  const props: Record<string, any> = {};

  if (!input || !input.schema) {
    return props;
  }

  const schema = input.schema;

  for (const key of UNIVERSAL_TOP_LEVEL_KEYS) {
    if (schema[key] !== undefined) {
      props[key] = schema[key];
    }
  }

  if (schema.type && HTML_TYPE_INPUTS.includes(schema.type)) {
    props.type = schema.type;
  }

  // PHP SelectInput::setLoadData() emits `data_urls` at the schema top level, outside the whitelist; without this
  // mapping the select's `dataUrls` prop never gets it and dependent-option loading does not fire.
  if (schema.data_urls !== undefined && props.dataUrls === undefined) {
    props.dataUrls = schema.data_urls;
  }

  if (schema.options && typeof schema.options === 'object' && !Array.isArray(schema.options)) {
    for (const key in schema.options) {
      const camelKey = toCamelCase(key);

      if (props[camelKey] === undefined) {
        props[camelKey] = schema.options[key];
      }
    }
  }

  if (schema.props && typeof schema.props === 'object' && !Array.isArray(schema.props)) {
    props.htmlAttrs = schema.props;
  }

  // `disabled` / `readonly` / `required` may be conditions on the form data (an expression string, a rule
  // map, a function): the component gets the boolean they give now. Without the data they stay as written.
  if (ctx.conditions) {
    for (const flag of FLAG_KEYS) {
      if (props[flag] !== undefined) {
        props[flag] = evalCondition(props[flag], ctx.conditions, false);
      }
    }
  }

  // Language handling: only a translatable field (a `multi_lang` flag on an allowed type) carries languages.
  // `currentLanguage` is the language it shows (languageFor: the form's in a multilingual form, else the field's
  // own choice or its default), `availableLanguages` the ones it offers. On any other field the flag does nothing.
  if (isTranslatableField(schema, ctx)) {
    props.currentLanguage = languageFor(schema, schema.key || '', ctx);
    props.availableLanguages = fieldLanguageCodes(schema, ctx.langList);
  }

  return props;
}

/** Field types whose native control honours `readonly` (text-like): a form-level `readonly`
 *  keeps them readable/selectable; every other type is disabled instead. */
const READONLY_CAPABLE_TYPES = [
  'text',
  'textarea',
  'email',
  'password',
  'url',
  'tel',
  'search',
  'number',
  'date',
  'time',
  'datetime',
  'date-time',
  'datetime-local'
];

/** The form-level lock (`FormLock`) as far as props are concerned. */
export interface PropsLock {
  disabled: boolean;
  readonly: boolean;
  busy: boolean;
}

/**
 * `getInputProps` under the form-level lock. The lock only ever adds a lock, so a schema
 * `disabled`/`readonly` field stays locked when the form flag is off.
 */
export function getLockedInputProps(input: any, ctx: GetInputPropsCtx, lock: PropsLock): Record<string, any> {
  const props = getInputProps(input, ctx);

  if (lock.disabled || lock.busy) {
    props.disabled = true;
  }

  if (lock.readonly) {
    props.readonly = true;

    // A select, checkbox, switch, ... has no readonly state in HTML: the control would
    // change on screen while the form drops the edit. Those are disabled instead.
    if (!READONLY_CAPABLE_TYPES.includes(String(input && input.schema ? input.schema.type : ''))) {
      props.disabled = true;
    }
  }

  return props;
}

/** Suffixes of the ids the form shell gives to a field's error text and help text (`<field id>-error`, `-help`). */
export const ERROR_ID_SUFFIX = '-error';
export const HELP_ID_SUFFIX = '-help';

/**
 * The `aria-describedby` of a field's control: the id of the error text while an error shows, then the id of
 * the help text while the field has a description. The one place that builds it; the form hands it to every
 * input as the `ariaDescribedby` prop and each input binds it on its focusable control. `undefined` when
 * neither element exists (the attribute is then not rendered).
 */
export function fieldDescribedBy(fieldId: string, shown: { error?: boolean; help?: boolean }): string | undefined {
  const ids: string[] = [];

  if (shown.error) {
    ids.push(fieldId + ERROR_ID_SUFFIX);
  }

  if (shown.help) {
    ids.push(fieldId + HELP_ID_SUFFIX);
  }

  return ids.length > 0 ? ids.join(' ') : undefined;
}
