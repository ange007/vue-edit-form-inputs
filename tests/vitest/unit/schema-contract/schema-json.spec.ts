/**
 * schema.json (JSON Schema draft 2020-12) is generated from src/schema/contract.ts: it is fresh,
 * and every type of the registry has its entry.
 */
import fs from 'fs';
import path from 'path';
import { describe, it, expect } from 'vitest';
import { buildJsonSchema } from '../../../../src/schema/jsonSchema';
import { KNOWN_FIELD_TYPES, SCHEMA_TYPE_KEYS, CHOICE_TYPES, BASE_KEYS } from '../../../../src/schema/contract';
import { BASIC_INPUT_TYPES, STRUCTURE_TYPES } from '../../../../src/core/inputs/typeLists';

const FILE = path.resolve(__dirname, '../../../../schema.json');
const committed = JSON.parse(fs.readFileSync(FILE, 'utf8'));

describe('schema.json', () => {
  it('is the output of buildJsonSchema() (run `node scripts/build-schema-json.mjs` after a change to the contract)', () => {
    expect(fs.readFileSync(FILE, 'utf8')).toBe(JSON.stringify(buildJsonSchema(), null, 2) + '\n');
  });

  it('is a JSON Schema draft 2020-12 for an array of fields', () => {
    expect(committed.$schema).toBe('https://json-schema.org/draft/2020-12/schema');
    expect(committed.type).toBe('array');
    expect(committed.items).toEqual({ $ref: '#/$defs/field' });
  });

  it('lists every type of the registry as known, and every leaf type has an entry', () => {
    const known: string[] = committed.$defs.knownTypes.enum;

    for (const type of [...BASIC_INPUT_TYPES, ...STRUCTURE_TYPES, 'custom']) {
      expect(known, type).toContain(type);
    }

    expect(known.sort()).toEqual([...KNOWN_FIELD_TYPES].sort());

    const entries: any[] = committed.$defs.field.allOf;
    const entryTypes = entries.map(e => e.if.properties.type.const).sort();

    expect(entryTypes).toEqual(Object.keys(SCHEMA_TYPE_KEYS).sort());
  });

  it('describes every key of a type with its JSON type', () => {
    const number = committed.$defs.field.allOf.find((e: any) => e.if.properties.type.const === 'number');

    expect(number.then.properties.min.anyOf[0]).toEqual({ type: 'number' });
    expect(number.then.properties.options.properties.step).toBeDefined();
  });

  it('select-like types take the choices as items or as an options array', () => {
    for (const type of CHOICE_TYPES) {
      const entry = committed.$defs.field.allOf.find((e: any) => e.if.properties.type.const === type);

      expect(JSON.stringify(entry.then.properties.options), type).toContain('#/$defs/choices');
      expect(JSON.stringify(entry.then.properties.items), type).toContain('#/$defs/choices');
    }
  });

  it('has a property for every base key, and conditions and rules by reference', () => {
    const props = committed.$defs.field.properties;

    expect(Object.keys(BASE_KEYS).every(key => key in props)).toBe(true);
    expect(props.visible).toEqual({ $ref: '#/$defs/condition' });
    expect(props.required).toEqual({ $ref: '#/$defs/condition' });
    expect(props.rules).toEqual({ $ref: '#/$defs/rules' });
  });

  it('a custom field requires its component', () => {
    const custom = committed.$defs.field.allOf.find((e: any) => e.if.properties.type.const === 'custom');

    expect(custom.then.required).toEqual(['component']);
  });
});
