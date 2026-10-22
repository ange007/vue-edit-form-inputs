export const UNIVERSAL_TOP_LEVEL_KEYS = [
  'name', 'placeholder', 'disabled', 'readonly', 'required', 'helpText',
  'class', 'style', 'value', 'items', 'rules', 'conditions',
  'multiLang', 'currentLanguage', 'availableLanguages', 'inputs',
  'languageSelectorPosition',
  // SelectInput::toArray() (php-foundation) puts these at the schema TOP
  // LEVEL, not under `options` — they're universal behavior flags (same
  // category as required/disabled/readonly), not adapter-specific config.
  // Without this, `clearable`/`multiple` never reached the Select component's
  // props: the value stayed at its default `false` regardless of what
  // setClearable()/setMultiple() put in the schema, so a clearable select
  // silently rendered as a plain non-clearable one — and SelectInput's
  // adapterComponent() computed decides ComboboxInput-vs-native adapter
  // from these flags, so the wrong COMPONENT was picked entirely.
  'clearable', 'multiple'
] as const;

// Convert snake_case schema keys to camelCase for Vue component props
// e.g. data_urls → dataUrls, upload_url → uploadUrl
export function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, char: string) => char.toUpperCase());
}

export interface GetInputPropsCtx {
  isMultiLangMode: boolean
  currentLang: string
  inputLanguages: Record<string, string>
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
 * `type` in the schema is the HTML type of the field only for the text and date
 * families.
 *
 * For all others it is the FIELD KIND ('switch', 'select', 'spin-number', …).
 * When such a value was passed further as the `type` prop, it leaked into the
 * markup: in the switch fallback `<input type="checkbox">` turned into
 * `<input type="switch">` — not a valid HTML type, so the browser rendered a
 * text field, and the field showed its value ("true") instead of a switch.
 *
 * Therefore the prop goes only to the families that read the HTML type from
 * it; the rest never sees it, and it cannot leak into the markup.
 */
const HTML_TYPE_INPUTS = [
  'text', 'password', 'email', 'url', 'tel', 'search', 'number',
  'date', 'date-time', 'date-range', 'datetime',
];

export function getInputProps(input: any, ctx: GetInputPropsCtx): Record<string, any> {
  const props: Record<string, any> = {};

  if (!input || !input.schema) {
    return props;
  }

  const schema = input.schema;

  // Tier 1: universal top-level keys
  for (const key of UNIVERSAL_TOP_LEVEL_KEYS) {
    if (schema[key] !== undefined) {
      props[key] = schema[key];
    }
  }

  if (schema.type && HTML_TYPE_INPUTS.includes(schema.type)) {
    props.type = schema.type;
  }

  // PHP SelectInput::setLoadData() emits `data_urls` at the schema TOP LEVEL
  // (not under options), and it's not in the universal whitelist — so it never
  // reached the select's `dataUrls` prop and dependent-option loading (e.g.
  // work-tasks worker_id ← worker_group_id) silently never fired. Map it.
  if (schema.data_urls !== undefined && props.dataUrls === undefined) {
    props.dataUrls = schema.data_urls;
  }

  // Tier 2: schema.options.* → spread as camelCased props
  if (schema.options && typeof schema.options === 'object' && !Array.isArray(schema.options)) {
    for (const key in schema.options) {
      const camelKey = toCamelCase(key);

      if (props[camelKey] === undefined) {
        props[camelKey] = schema.options[key];
      }
    }
  }

  // Tier 3: schema.props → htmlAttrs passthrough (NOT flattened)
  if (schema.props && typeof schema.props === 'object' && !Array.isArray(schema.props)) {
    props.htmlAttrs = schema.props;
  }

  // Language handling.
  // inputLanguages map stores ONLY user-driven per-input overrides
  // (via per-input lang button). schema.currentLanguage is a fallback default;
  // global currentLang wins by default so top-level lang selector propagates
  // to all un-overridden inputs.
  if (ctx.isMultiLangMode || schema.multiLang) {
    const inputKey = schema.key || '';

    if (schema.multiLang && inputKey) {
      props.currentLanguage = ctx.inputLanguages[inputKey]
        || ctx.currentLang
        || schema.currentLanguage
        || 'en';
    } else {
      props.currentLanguage = ctx.currentLang;
    }

    props.availableLanguages = schema.availableLanguages || ['en', 'uk'];
  }

  return props;
}
