/**
 * Keeps the public demo honest: every schema of the playground pages is valid (`validateSchema`),
 * and the kitchen sink has a field for every type of the registry.
 */
import { describe, it, expect } from 'vitest';
import { INPUT_TYPES } from '../../../../src/components/inputs';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';
import { validateSchema } from '../../../../src/schema/validateSchema';
import { MULTI_LANG_TYPES } from '../../../../src/schema/contract';
import { createMockApi } from '../../../../examples/playground/mock';
import {
  buildKitchenSinkSchema,
  buildRemoteSchema,
  demoSchemas,
  kitchenSinkSchema,
  multilingualSample,
  multilingualSchema,
  translatableFieldsSample,
  translatableFieldsSchema,
  playgroundSample,
  validationRules
} from '../../../../examples/playground/schemas';

// Every rule that exists: the built-in ones plus the per-form rules of the validation page.
const ruleNames = [...new ValidationEngine().getRules(), ...Object.keys(validationRules)];

const problems = (schema: unknown) =>
  validateSchema(schema, { rules: ruleNames }).errors.map(e => `${e.path}: ${e.code} ${e.message}`);

describe('demo schemas', () => {
  const all: Record<string, unknown> = { ...demoSchemas, remote: buildRemoteSchema(createMockApi()) };

  it.each(Object.keys(all))('the "%s" schema is valid', name => {
    expect(problems(all[name])).toEqual([]);
  });

  it('has at least the pages of the demo', () => {
    expect(Object.keys(all).sort()).toEqual([
      'adapter',
      'formState',
      'kitchenSink',
      'multilingual',
      'playground',
      'remote',
      'structures',
      'theming',
      'translatableFields',
      'validation'
    ]);
  });
});

describe('kitchen sink', () => {
  it('has a field for every type of the registry', () => {
    const covered = new Set(kitchenSinkSchema.map(field => field.type));

    for (const type of Object.keys(INPUT_TYPES)) {
      expect(covered.has(type), `no kitchen sink field for type "${type}"`).toBe(true);
    }
  });

  it('uses unique keys', () => {
    const keys = kitchenSinkSchema.map(field => field.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it('picks up a type added to the registry without a change to the page', () => {
    const schema = buildKitchenSinkSchema([...Object.keys(INPUT_TYPES), 'a-new-type']);

    expect(schema.at(-1)).toMatchObject({ type: 'a-new-type', key: 'a_new_type', label: 'a-new-type' });
  });
});

describe('multilingual page, part A: a multilingual form', () => {
  const translated = multilingualSchema.filter(field => field.options?.multi_lang === true);

  it('has translated fields (title, summary, body, landing page), a MultiLangSection and one required:all field', () => {
    expect(translated.map(field => [field.key, field.type])).toEqual([
      ['title', 'text'],
      ['summary', 'textarea'],
      ['body', 'rich-text'],
      ['landing', 'url']
    ]);
    expect(multilingualSchema.some(field => field.type === 'multilang-section')).toBe(true);
    expect(multilingualSchema.filter(field => field.rules === 'required:all')).toHaveLength(1);
  });

  it('translates only types of the allow-list, and keeps the SKU a plain value', () => {
    for (const field of translated) {
      expect(MULTI_LANG_TYPES, field.type).toContain(field.type);
    }

    const sku = multilingualSchema.find(field => field.key === 'sku')!;

    expect(sku.options?.multi_lang).toBeUndefined();
    expect(typeof multilingualSample.sku).toBe('string');
  });

  it('seeds en and uk, and the required:all field in English only, so validate names "(UK, DE)"', () => {
    const required = multilingualSchema.find(field => field.rules === 'required:all')!;

    expect(Object.keys(multilingualSample[required.key])).toEqual(['en']);

    for (const field of translated.filter(field => field !== required)) {
      expect(Object.keys(multilingualSample[field.key]), field.key).toEqual(['en', 'uk']);
    }
  });

  it('labels and describes the SEO section and its fields in en, uk and de, and seeds en', () => {
    const seo = multilingualSchema.find(field => field.type === 'multilang-section')!;

    for (const text of [
      seo.label,
      seo.description,
      ...seo.inputs.flatMap((input: any) => [input.label, input.description])
    ]) {
      expect(Object.keys(text).sort(), JSON.stringify(text)).toEqual(['de', 'en', 'uk']);
    }

    expect(seo.label.en).toBe('SEO (one block per language)');
    expect(multilingualSample.seo.en.meta_title).toBeTruthy();
  });
});

describe('multilingual page, part B: translatable fields in an ordinary form', () => {
  it('has one multi_lang field for each allowed type, and nothing else', () => {
    expect(translatableFieldsSchema.map(field => field.type)).toEqual([
      'text',
      'textarea',
      'rich-text',
      'editor',
      'url',
      'email',
      'tel',
      'search',
      'tags'
    ]);
    expect([...MULTI_LANG_TYPES].sort()).toEqual(translatableFieldsSchema.map(field => field.type).sort());
    expect(translatableFieldsSchema.every(field => field.options?.multi_lang === true)).toBe(true);
  });

  it('seeds en and uk and leaves de empty, so en and uk are filled and de is empty in every switch', () => {
    for (const field of translatableFieldsSchema) {
      expect(Object.keys(translatableFieldsSample[field.key]), field.key).toEqual(['en', 'uk']);
    }
  });

  it('has no color, number, select or other unsupported multi_lang field on either part', () => {
    for (const field of [...multilingualSchema, ...translatableFieldsSchema]) {
      if (field.options?.multi_lang === true) {
        expect(MULTI_LANG_TYPES, field.type).toContain(field.type);
      }
    }
  });
});

describe('playground sample', () => {
  it('is JSON that holds a valid schema', () => {
    expect(problems(JSON.parse(playgroundSample))).toEqual([]);
  });
});
