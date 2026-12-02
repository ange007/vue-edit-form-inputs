import { describe, it, expect, beforeEach } from 'vitest';
import { SchemaParser } from '../../../../src/core/SchemaParser';
import { TBaseFormInputSchema } from '../../../../src/types/interfaces';

// The typed schema says `rules?: string[]`, but the server joins rules with ','
// and the legacy format also accepts one string or object rules — the whole point
// of this spec is that SchemaParser handles those untyped shapes.
function rulesSchema(rules: any) {
  return [{ type: 'text', key: 'field', label: 'Field', rules }] as unknown as TBaseFormInputSchema[];
}

describe('SchemaParser - rules to validation conversion', () => {
  let schemaParser: SchemaParser;

  beforeEach(() => {
    schemaParser = new SchemaParser({
      language: 'en',
      isMultiLang: false,
      strictMode: false,
      allowUnknownTypes: true
    });
  });

  it('splits a comma-joined rule string into separate rules', () => {
    const result = schemaParser.parse(rulesSchema('required,email'));

    expect(result.inputs).toHaveLength(1);
    const rules = result.inputs[0].getValidationRules();
    expect(rules.map(r => r.name)).toEqual(['required', 'email']);
  });

  it('still splits a pipe-joined rule string into separate rules', () => {
    const result = schemaParser.parse(rulesSchema('required|email'));

    const rules = result.inputs[0].getValidationRules();
    expect(rules.map(r => r.name)).toEqual(['required', 'email']);
  });

  it('treats regex:/^a|b$/ as ONE rule with the pattern intact', () => {
    const result = schemaParser.parse(rulesSchema('regex:/^a|b$/'));

    const rules = result.inputs[0].getValidationRules();
    expect(rules).toHaveLength(1);
    expect(rules[0].name).toBe('regex');
    expect(rules[0].params[0]).toBe('/^a|b$/');
  });

  // A comma after a rule's params that names no known rule continues the params: `min:3,20` is ONE rule.
  it('keeps a params list joined by a comma with its rule', () => {
    const result = schemaParser.parse(rulesSchema('required,min:3,20'));

    const rules = result.inputs[0].getValidationRules();
    expect(rules.map(r => r.name)).toEqual(['required', 'min']);
    expect(rules[1].params).toEqual(['3', '20']);
  });

  it('keeps a multi-param rule that arrives in object form', () => {
    const result = schemaParser.parse(rulesSchema([{ name: 'between', params: [1, 10] }]));

    const rules = result.inputs[0].getValidationRules();
    expect(rules).toHaveLength(1);
    expect(rules[0].name).toBe('between');
    expect(rules[0].params).toEqual([1, 10]);
  });

  it('coerces a single numeric parameter into a one-element params array', () => {
    const result = schemaParser.parse(rulesSchema('min:3'));

    const rules = result.inputs[0].getValidationRules();
    expect(rules).toHaveLength(1);
    expect(rules[0].name).toBe('min');
    expect(rules[0].params).toEqual(['3']);
  });

  it('coerces a params scalar on an object rule into an array', () => {
    const result = schemaParser.parse(rulesSchema([{ name: 'min', params: '3' }]));

    const rules = result.inputs[0].getValidationRules();
    expect(rules).toHaveLength(1);
    expect(rules[0].name).toBe('min');
    expect(rules[0].params).toEqual(['3']);
  });

  it('gives a rule-less object an empty params array', () => {
    const result = schemaParser.parse(rulesSchema([{ name: 'required' }]));

    const rules = result.inputs[0].getValidationRules();
    expect(rules).toHaveLength(1);
    expect(rules[0].name).toBe('required');
    expect(rules[0].params).toEqual([]);
  });

  it('keeps a regex pattern verbatim when it is joined by a comma', () => {
    const result = schemaParser.parse(rulesSchema('required,regex:/^a|b$/'));

    const rules = result.inputs[0].getValidationRules();
    expect(rules.map(r => r.name)).toEqual(['required', 'regex']);
    expect(rules[1].params).toEqual(['/^a|b$/']);
  });

  it('keeps each object rule message after conversion', () => {
    const result = schemaParser.parse(
      rulesSchema([
        { name: 'required', params: [], message: 'Name is required' },
        { name: 'min', params: ['3'], message: 'Name must be at least 3 characters' }
      ])
    );

    const rules = result.inputs[0].getValidationRules();
    expect(rules.map(r => r.name)).toEqual(['required', 'min']);
    expect(rules[1].params).toEqual(['3']);
    expect(rules[0].message).toBe('Name is required');
    expect(rules[1].message).toBe('Name must be at least 3 characters');
  });

  it('does not produce a rule named "required,email"', () => {
    const result = schemaParser.parse(rulesSchema('required,email'));

    const names = result.inputs[0].getValidationRules().map(r => r.name);
    expect(names).not.toContain('required,email');
  });

  it('converts the new-format validation array through the same parser', () => {
    const schema = [
      { type: 'text', key: 'field', label: 'Field', validation: 'required,min:3' }
    ] as unknown as TBaseFormInputSchema[];

    const rules = schemaParser.parse(schema).inputs[0].getValidationRules();
    expect(rules.map(r => r.name)).toEqual(['required', 'min']);
    expect(rules[1].params).toEqual(['3']);
  });

  it('drops null validation entries without inventing a required rule', () => {
    const schema = [
      { type: 'text', key: 'field', label: 'Field', validation: [null] }
    ] as unknown as TBaseFormInputSchema[];

    expect(schemaParser.parse(schema).inputs[0].getValidationRules()).toHaveLength(0);
  });

  it('keeps the legacy required fallback for a validation object without a name', () => {
    const schema = [
      { type: 'text', key: 'field', label: 'Field', validation: [{ message: 'Legacy' }] }
    ] as unknown as TBaseFormInputSchema[];

    const rules = schemaParser.parse(schema).inputs[0].getValidationRules();
    expect(rules).toHaveLength(1);
    expect(rules[0].name).toBe('required');
  });

  it('keeps the legacy required fallback for a rules object without a name', () => {
    const result = schemaParser.parse(rulesSchema([{ message: 'Legacy' }]));

    const rules = result.inputs[0].getValidationRules();
    expect(rules).toHaveLength(1);
    expect(rules[0].name).toBe('required');
  });
});
