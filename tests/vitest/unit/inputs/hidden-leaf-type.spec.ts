import { describe, it, expect, beforeEach } from 'vitest';
import { SchemaParser, createSchemaParser } from '../../../../src/core/SchemaParser';

// Stage 1 of efi-feature-missing-inputs-s2-hidden-type-registration:
// the schema parser must accept 'hidden' as a leaf input type.
//
// The real unknown-type gate is inputFactory.hasInputType() inside
// validateSchema (SchemaParser.ts), which produces
// "Unknown input type '<type>' at index <i>". validateInputType is a
// per-type constraint validator that explicitly skips unregistered
// types, so it is not where the gate lives.

describe("SchemaParser - 'hidden' leaf input type", () => {
  let parser: SchemaParser;

  beforeEach(() => {
    parser = createSchemaParser({
      language: 'en',
      strictMode: true,
      allowUnknownTypes: false
    });
  });

  it("registers 'hidden' as an input type and validateInputType reports no error for it", () => {
    const parserAny = parser as any;

    // Registration is the gate that makes 'hidden' a known type.
    expect(parserAny.inputFactory.hasInputType('hidden')).toBe(true);

    // validateInputType must not add type-specific errors for hidden.
    const result = parserAny.validateInputType({ type: 'hidden', key: 'token' }, 0);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
  });

  it('parses a minimal hidden item without an unknown-type error', () => {
    const result = parser.parse([{ type: 'hidden', key: 'token', value: 'secret' }]);

    const unknownErrors = result.errors.filter(e => e.includes("Unknown input type 'hidden'"));
    expect(unknownErrors).toEqual([]);
    expect(result.inputs).toHaveLength(1);
    // Parsed inputs expose the type via getType(); a regression that swapped in the
    // 'text' placeholder fallback (createPlaceholderInput) would report 'text' here.
    expect(result.inputs[0].getType()).toBe('hidden');
    expect(result.metadata.inputTypes['hidden']).toBe(1);
  });

  it('treats a hidden item with structure-like keys as a leaf, not a container', () => {
    const result = parser.parse([
      {
        type: 'hidden',
        key: 'token',
        value: 'x',
        items: [{ type: 'text', key: 'child' }]
      } as any
    ]);

    const unknownErrors = result.errors.filter(e => e.includes("Unknown input type 'hidden'"));
    expect(unknownErrors).toEqual([]);
    // The 'items' list is option/data for a leaf, not nested structure: no child input created.
    expect(result.inputs).toHaveLength(1);
    expect(result.inputs.map(i => i.getKey())).not.toContain('child');
  });
});
