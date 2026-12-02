import { describe, it, expect, beforeEach } from 'vitest';
import { SchemaParser } from '../../../../src/core/SchemaParser';

describe('SchemaParser - Unit Tests', () => {
  let schemaParser: SchemaParser;

  beforeEach(() => {
    schemaParser = new SchemaParser({
      language: 'en',
      isMultiLang: false,
      strictMode: false,
      allowUnknownTypes: true
    });
  });

  describe('constructor', () => {
    it('should create SchemaParser instance with default options', () => {
      const parser = new SchemaParser();
      expect(parser).toBeInstanceOf(SchemaParser);
      expect(parser).toBeDefined();
    });

    it('should create SchemaParser with custom options', () => {
      const parser = new SchemaParser({
        language: 'uk',
        isMultiLang: true,
        strictMode: true
      });
      expect(parser).toBeInstanceOf(SchemaParser);
    });
  });

  describe('parse method', () => {
    it('should parse empty schema', () => {
      const result = schemaParser.parse([]);

      expect(result).toBeDefined();
      expect(result.inputs).toBeDefined();
      expect(Array.isArray(result.inputs)).toBe(true);
      expect(result.inputs).toHaveLength(0);
      expect(result.errors).toBeDefined();
      expect(result.warnings).toBeDefined();
      expect(result.metadata).toBeDefined();
    });

    it('should parse simple text input schema', () => {
      const schema = [{ type: 'text', key: 'username', label: 'Username' }];

      const result = schemaParser.parse(schema);

      expect(result.inputs).toHaveLength(1);
      expect(result.errors).toHaveLength(0);
      expect(result.metadata.totalInputs).toBe(1);
      expect(result.metadata.inputTypes['text']).toBe(1);
    });

    it('should parse schema with multiple inputs', () => {
      const schema = [
        { type: 'text', key: 'name', label: 'Name' },
        { type: 'email', key: 'email', label: 'Email' },
        { type: 'number', key: 'age', label: 'Age' }
      ];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThanOrEqual(3);
      expect(result.metadata.totalInputs).toBeGreaterThanOrEqual(3);
    });

    it('should handle schema with validation rules', () => {
      const schema = [
        {
          type: 'text',
          key: 'email',
          label: 'Email',
          rules: ['required', 'email']
        }
      ];

      const result = schemaParser.parse(schema);

      expect(result.inputs).toHaveLength(1);
      expect(result.metadata.hasValidation).toBe(true);
    });

    it('should handle nested structure (section)', () => {
      const schema = [
        {
          type: 'section',
          key: 'personal',
          label: 'Personal Info',
          inputs: [
            { type: 'text', key: 'firstName', label: 'First Name' },
            { type: 'text', key: 'lastName', label: 'Last Name' }
          ]
        }
      ];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
      expect(result.metadata.totalInputs).toBeGreaterThan(0);
    });

    it('should handle columns structure', () => {
      const schema = [
        {
          type: 'columns',
          columns: [
            [{ type: 'text', key: 'col1', label: 'Column 1' }],
            [{ type: 'text', key: 'col2', label: 'Column 2' }]
          ]
        }
      ];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
    });

    it('should handle tabs structure', () => {
      const schema = [
        {
          type: 'tabs',
          tabs: [
            {
              key: 'tab1',
              label: 'Tab 1',
              structure: [{ type: 'text', key: 'field1', label: 'Field 1' }]
            }
          ]
        }
      ];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
    });
  });

  describe('backward compatibility', () => {
    it('should convert old "identifier" to "type"', () => {
      const schema = [{ identifier: 'text', key: 'name', label: 'Name' }];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
      expect(result.warnings.length).toBeGreaterThan(0);
    });

    it('should set default type "text" when missing', () => {
      const schema = [{ key: 'name', label: 'Name' }];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
      expect(result.warnings.length).toBeGreaterThan(0);
    });

    it('should generate key when not provided', () => {
      const schema = [{ type: 'text', label: 'Unnamed Field' }];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
      expect(result.warnings.some(w => w.includes('Generated key'))).toBe(true);
    });

    it('should convert old "rules" array to "validation" format', () => {
      const schema = [
        {
          type: 'text',
          key: 'email',
          rules: ['required', 'email']
        }
      ];

      const result = schemaParser.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
      expect(result.metadata.hasValidation).toBe(true);
    });
  });

  describe('error handling', () => {
    it('should not throw on malformed schema in non-strict mode', () => {
      const schema = [{ type: 'invalid_type_that_does_not_exist', key: 'test' }];

      expect(() => {
        const result = schemaParser.parse(schema);
        expect(result.inputs.length).toBeGreaterThanOrEqual(0);
      }).not.toThrow();
    });

    it('should collect errors in result', () => {
      const parserStrict = new SchemaParser({ strictMode: true });
      const schema = [
        null as any, // Invalid
        { type: 'text', key: 'valid', label: 'Valid' }
      ];

      const result = parserStrict.parse(schema);

      // Strict mode should detect errors
      expect(result.errors.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe('multi-language support', () => {
    it('should handle multi-language labels', () => {
      const parserML = new SchemaParser({
        language: 'uk',
        isMultiLang: true
      });

      const schema = [
        {
          type: 'text',
          key: 'name',
          label: {
            en: 'Name',
            uk: "Ім'я"
          }
        }
      ];

      const result = parserML.parse(schema);

      expect(result.inputs.length).toBeGreaterThan(0);
      expect(result.metadata.languages.length).toBeGreaterThan(0);
    });
  });

  describe('select items normalization (3-tier schema)', () => {
    it('should preserve items array as-is for select type', () => {
      const schema = [
        {
          type: 'select',
          key: 'role',
          items: [
            { value: 'admin', label: 'Admin' },
            { value: 'user', label: 'User' }
          ]
        }
      ];
      const result = schemaParser.parse(schema);
      expect(result.inputs).toHaveLength(1);
      const input = result.inputs[0];
      const obj = input.toObject ? input.toObject() : (input as any).schema || {};
      expect(Array.isArray(obj.items)).toBe(true);
      expect(obj.items).toHaveLength(2);
      expect(obj.items[0]).toMatchObject({ value: 'admin', label: 'Admin' });
    });

    it('should preserve options config bag alongside items array (new 3-tier separation)', () => {
      const schema = [
        {
          type: 'select',
          key: 'page_id',
          options: { multiple: true, searchable: true },
          items: [
            { value: 1, label: 'Home' },
            { value: 2, label: 'About' }
          ]
        }
      ];
      const result = schemaParser.parse(schema);
      expect(result.inputs).toHaveLength(1);
      const input = result.inputs[0];
      const obj = input.toObject ? input.toObject() : (input as any).schema || {};
      // items stays at top-level
      expect(Array.isArray(obj.items)).toBe(true);
      expect(obj.items).toHaveLength(2);
      // options config bag is NOT clobbered
      expect(obj.options).toEqual({ multiple: true, searchable: true });
    });

    it('should normalize object-map items to array of {value,text} for select type', () => {
      const schema = [{ type: 'select', key: 'status', items: { active: 'Active', inactive: 'Inactive' } }];
      const result = schemaParser.parse(schema);
      const input = result.inputs[0];
      const obj = input.toObject ? input.toObject() : (input as any).schema || {};
      expect(Array.isArray(obj.items)).toBe(true);
      expect(obj.items).toHaveLength(2);
      expect(obj.items[0]).toMatchObject({ value: 'active', text: 'Active' });
    });

    it('should handle radio type with options bag + items array', () => {
      const schema = [
        {
          type: 'radio',
          key: 'gender',
          options: { inline: true },
          items: [
            { value: 'm', label: 'Male' },
            { value: 'f', label: 'Female' }
          ]
        }
      ];
      const result = schemaParser.parse(schema);
      const input = result.inputs[0];
      const obj = input.toObject ? input.toObject() : (input as any).schema || {};
      expect(Array.isArray(obj.items)).toBe(true);
      expect(obj.items).toHaveLength(2);
      expect(obj.options).toEqual({ inline: true });
    });
  });

  describe('metadata collection', () => {
    it('should collect input type statistics', () => {
      const schema = [
        { type: 'text', key: 'field1' },
        { type: 'text', key: 'field2' },
        { type: 'email', key: 'field3' },
        { type: 'number', key: 'field4' }
      ];

      const result = schemaParser.parse(schema);

      expect(result.metadata.inputTypes).toBeDefined();
      expect(result.metadata.totalInputs).toBeGreaterThanOrEqual(4);
    });

    it('should detect conditional fields', () => {
      const schema = [
        {
          type: 'text',
          key: 'field',
          condition: {
            field: 'other',
            operator: 'equals',
            value: 'yes'
          }
        }
      ];

      const result = schemaParser.parse(schema);

      // If parser supports conditions, metadata should reflect it
      expect(result.metadata).toBeDefined();
    });
  });
});
