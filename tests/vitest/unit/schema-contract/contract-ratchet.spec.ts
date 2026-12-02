/**
 * Ratchet: the exported TypeScript schema types and the runtime contract cannot drift apart.
 *
 * The test walks the schema interfaces of src/types/input-types.ts with the TypeScript compiler and
 * compares their keys with the tables in src/schema/contract.ts (what `normalizeFieldSchema` moves,
 * what the form reads). A key declared in a type with no runtime owner fails here - that is how
 * `options: [...]`, `min`/`max` and `maxLength` once promised in the types did nothing. The other
 * direction fails too: a key the runtime honours but no type declares.
 */
import path from 'path';
import ts from 'typescript';
import { describe, it, expect } from 'vitest';
import {
  BASE_KEYS,
  SCHEMA_TYPE_KEYS,
  SCHEMA_TYPE_FORM_KEYS,
  TOP_LEVEL_PROP_KEYS,
  KNOWN_FIELD_TYPES,
  normalizeFieldSchema
} from '../../../../src/schema/contract';

const SRC = path.resolve(__dirname, '../../../../src');
const TYPES_FILE = path.join(SRC, 'types/input-types.ts');
const INTERFACES_FILE = path.join(SRC, 'types/interfaces.ts');

const program = ts.createProgram([TYPES_FILE, INTERFACES_FILE], {
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  strict: true,
  skipLibCheck: true,
  noEmit: true,
  types: []
});
const checker = program.getTypeChecker();

function exportsOf(file: string): ts.Symbol[] {
  const source = program.getSourceFile(file)!;
  const moduleSymbol = checker.getSymbolAtLocation(source)!;

  return checker.getExportsOfModule(moduleSymbol);
}

function literalsOf(type: ts.Type): string[] {
  if (type.isUnion()) {
    return type.types.flatMap(literalsOf);
  }

  return type.isStringLiteral() ? [type.value] : [];
}

interface Declared {
  name: string;
  types: string[];
  keys: string[];
}

function declaredSchemas(): Declared[] {
  return exportsOf(TYPES_FILE)
    .filter(symbol => /InputSchema$/.test(symbol.name) && symbol.name !== 'AnyInputSchema')
    .map(symbol => {
      const type = checker.getDeclaredTypeOfSymbol(symbol);
      const props = checker.getPropertiesOfType(type);
      const typeProp = props.find(p => p.name === 'type')!;
      const types = literalsOf(checker.getTypeOfSymbolAtLocation(typeProp, typeProp.valueDeclaration!));

      return { name: symbol.name, types, keys: props.map(p => p.name) };
    });
}

function inputTypeUnion(): string[] {
  const symbol = exportsOf(TYPES_FILE).find(s => s.name === 'InputType')!;

  return literalsOf(checker.getDeclaredTypeOfSymbol(symbol));
}

function baseSchemaKeys(): string[] {
  const symbol = exportsOf(INTERFACES_FILE).find(s => s.name === 'TBaseFormInputSchema')!;

  return checker.getPropertiesOfType(checker.getDeclaredTypeOfSymbol(symbol)).map(p => p.name);
}

const tableKeys = (type: string): string[] => [
  ...Object.keys(SCHEMA_TYPE_KEYS[type] || {}),
  ...Object.keys(SCHEMA_TYPE_FORM_KEYS[type] || {})
];

describe('schema types vs the runtime contract', () => {
  const schemas = declaredSchemas();

  it('finds the schema interfaces (the walk itself works)', () => {
    expect(schemas.length).toBeGreaterThanOrEqual(15);
    expect(schemas.every(s => s.types.length > 0)).toBe(true);
  });

  it('TBaseFormInputSchema declares exactly the base keys of the contract', () => {
    expect(baseSchemaKeys().sort()).toEqual(Object.keys(BASE_KEYS).sort());
  });

  for (const schema of declaredSchemas()) {
    describe(schema.name, () => {
      for (const type of schema.types) {
        it(`type '${type}': every declared key has a runtime owner, and the table has no ghost`, () => {
          const owned = new Set<string>([...Object.keys(BASE_KEYS), ...TOP_LEVEL_PROP_KEYS, ...tableKeys(type)]);
          const unowned = schema.keys.filter(key => !owned.has(key));

          expect(unowned, `declared by ${schema.name} but ignored at runtime`).toEqual([]);

          const declaredOwn = schema.keys.filter(
            key => !(key in BASE_KEYS) && !(TOP_LEVEL_PROP_KEYS as readonly string[]).includes(key)
          );
          const ghosts = tableKeys(type).filter(key => !declaredOwn.includes(key));

          expect(ghosts, `honoured at runtime but not declared by ${schema.name}`).toEqual([]);
        });
      }
    });
  }

  it('every InputType of the union is a type the runtime knows', () => {
    const unknown = inputTypeUnion().filter(type => !KNOWN_FIELD_TYPES.includes(type));

    expect(unknown).toEqual([]);
  });

  it('every key of a type table is moved into options by normalizeFieldSchema (and no other)', () => {
    for (const [type, keys] of Object.entries(SCHEMA_TYPE_KEYS)) {
      for (const key of Object.keys(keys)) {
        const out: any = normalizeFieldSchema({ type, key: 'f', [key]: 'marker' });

        expect(out.options, `${type}.${key}`).toEqual({ [key]: 'marker' });
      }

      const other: any = normalizeFieldSchema({ type, key: 'f', someOtherKeyThatNoTypeDeclares: 1 });

      expect(other.options).toBeUndefined();
    }
  });
});
