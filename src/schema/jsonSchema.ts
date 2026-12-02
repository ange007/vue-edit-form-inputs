/**
 * `buildJsonSchema()`: the JSON Schema (draft 2020-12) of a form schema, generated from the same
 * tables the normalizer and `validateSchema` read (src/schema/contract.ts), so the three cannot
 * disagree. `scripts/build-schema-json.mjs` writes it to `schema.json`; a PHP or Python backend
 * validates the schema it produces against that file in CI.
 *
 * What JSON cannot say stays out: a condition or a rule given as a function, a Vue component of a
 * `custom` field. The `type` is any string (a plugin adds its own) - the known types are listed in
 * `$defs.knownTypes`, and each of them has its own entry in `allOf`.
 */
import {
  BASE_KEYS,
  CHOICE_TYPES,
  CONDITION_KEYS,
  KNOWN_FIELD_TYPES,
  SCHEMA_TYPE_FORM_KEYS,
  SCHEMA_TYPE_KEYS,
  type KeySpec
} from './contract';

type JsonSchema = Record<string, any>;

const NUMERIC: JsonSchema = {
  anyOf: [{ type: 'number' }, { type: 'string', pattern: '^\\s*-?\\d+(\\.\\d+)?\\s*$' }]
};

function specToJson(spec: KeySpec): JsonSchema {
  switch (spec) {
    case 'string':
      return { type: 'string' };
    case 'number':
      return { type: 'number' };
    case 'numeric':
      return NUMERIC;
    case 'boolean':
      return { type: 'boolean' };
    case 'array':
      return { type: 'array' };
    case 'object':
      return { type: 'object' };
    default:
      return {};
  }
}

const FIELDS: JsonSchema = { type: 'array', items: { $ref: '#/$defs/field' } };

/** Definitions the keys of the base refer to. */
function baseProperty(key: string): JsonSchema {
  if ((CONDITION_KEYS as readonly string[]).includes(key)) {
    return { $ref: '#/$defs/condition' };
  }

  switch (key) {
    case 'rules':
    case 'validation':
      return { $ref: '#/$defs/rules' };
    case 'options':
      return { anyOf: [{ type: 'object' }, { $ref: '#/$defs/choices' }] };
    case 'items':
      return { anyOf: [{ $ref: '#/$defs/choices' }, { type: 'object' }, FIELDS] };
    case 'inputs':
    case 'structure':
      return FIELDS;
    case 'tabs':
      return { type: 'array', items: { type: 'object', properties: { structure: FIELDS, inputs: FIELDS } } };
    case 'columns':
      return { type: 'array', items: { anyOf: [FIELDS, { type: 'object' }] } };
    case 'label':
    case 'placeholder':
    case 'description':
      return { anyOf: [{ type: 'string' }, { type: 'object', additionalProperties: { type: 'string' } }] };
    case 'key':
      return { anyOf: [{ type: 'string' }, { type: 'number' }] };
    default:
      return specToJson(BASE_KEYS[key as keyof typeof BASE_KEYS].spec);
  }
}

function typeEntry(type: string): JsonSchema {
  const keys = { ...(SCHEMA_TYPE_KEYS[type] || {}), ...(SCHEMA_TYPE_FORM_KEYS[type] || {}) };
  const properties: Record<string, JsonSchema> = {};
  const optionProperties: Record<string, JsonSchema> = {};

  for (const [key, spec] of Object.entries(keys)) {
    properties[key] = specToJson(spec);
    optionProperties[key] = specToJson(spec);
  }

  if (CHOICE_TYPES.includes(type)) {
    // The choices are `items`, or `options` as an array (the same list).
    properties.items = { anyOf: [{ $ref: '#/$defs/choices' }, { type: 'object' }] };
    properties.options = { anyOf: [{ $ref: '#/$defs/choices' }, { type: 'object', properties: optionProperties }] };
  } else if (Object.keys(optionProperties).length > 0) {
    properties.options = { type: 'object', properties: optionProperties };
  }

  const entry: JsonSchema = {
    if: { properties: { type: { const: type } }, required: ['type'] },
    then: { properties }
  };

  if (type === 'custom') {
    entry.then.required = ['component'];
  }

  return entry;
}

/** The JSON Schema (draft 2020-12) of a form schema: an array of fields. */
export function buildJsonSchema(): JsonSchema {
  const baseProperties: Record<string, JsonSchema> = {};

  for (const key of Object.keys(BASE_KEYS)) {
    baseProperties[key] = baseProperty(key);
  }

  const leafTypes = Object.keys(SCHEMA_TYPE_KEYS);

  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'vue-edit-form-inputs form schema',
    description:
      'The `schema` prop of EditFormInputs: an array of fields. Generated from src/schema/contract.ts - do not edit.',
    type: 'array',
    items: { $ref: '#/$defs/field' },
    $defs: {
      knownTypes: {
        description: 'Types the form knows without a plugin. A plugin may add more: `type` is any string.',
        enum: [...KNOWN_FIELD_TYPES].sort()
      },
      condition: {
        description:
          "A condition on the form data: a boolean, an expression string (`role === 'admin' && age > 18`) or a rule map ({ field: rule }). In JavaScript a function (data) => boolean is accepted too.",
        type: ['boolean', 'string', 'object']
      },
      rules: {
        description:
          'Validation rules: a Laravel-style string (`required|min:3`), a rule object { name, params?, message? } or an array of them. In JavaScript a function is accepted too.',
        anyOf: [
          { type: 'string' },
          { $ref: '#/$defs/ruleObject' },
          { type: 'array', items: { anyOf: [{ type: 'string' }, { $ref: '#/$defs/ruleObject' }] } }
        ]
      },
      ruleObject: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 1 },
          params: {
            anyOf: [{ type: 'array' }, { type: 'string' }, { type: 'number' }, { type: 'boolean' }, { type: 'null' }]
          },
          message: { type: 'string' }
        }
      },
      choice: {
        description: 'One choice of a select-like field.',
        anyOf: [
          { type: ['string', 'number', 'boolean', 'null'] },
          {
            type: 'object',
            required: ['value'],
            properties: {
              value: {},
              label: { anyOf: [{ type: 'string' }, { type: 'object', additionalProperties: { type: 'string' } }] },
              text: { type: 'string' },
              html: { type: 'string' },
              disabled: { type: 'boolean' }
            }
          }
        ]
      },
      choices: { type: 'array', items: { $ref: '#/$defs/choice' } },
      field: {
        type: 'object',
        properties: { ...baseProperties, type: { type: 'string', minLength: 1 } },
        anyOf: [{ required: ['type'] }, { required: ['identifier'] }],
        allOf: leafTypes.map(typeEntry)
      }
    }
  };
}
