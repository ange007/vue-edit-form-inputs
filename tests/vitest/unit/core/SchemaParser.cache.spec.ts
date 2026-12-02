/**
 * Phase 10F: SchemaParser cache.
 * Repeated parse(sameSchemaRef) returns memoized result without re-parsing.
 */
import { describe, it, expect } from 'vitest';
import { createSchemaParser } from '../../../../src/core/SchemaParser';

describe('SchemaParser — parse cache (Phase 10F)', () => {
  it('returns same result for same schema reference', () => {
    const parser = createSchemaParser();
    const schema = [
      { type: 'text', key: 'name', label: 'Name' },
      { type: 'email', key: 'email', label: 'Email' }
    ];
    const r1 = parser.parse(schema);
    const r2 = parser.parse(schema);
    expect(r1).toBe(r2); // identity check — same object reference
  });

  it('returns new result for different schema reference (even with same content)', () => {
    const parser = createSchemaParser();
    const s1 = [{ type: 'text', key: 'a' }];
    const s2 = [{ type: 'text', key: 'a' }];
    const r1 = parser.parse(s1);
    const r2 = parser.parse(s2);
    expect(r1).not.toBe(r2); // different array refs → no cache hit
    expect(r1.inputs.length).toBe(r2.inputs.length);
  });

  it('clearCache() invalidates cache', () => {
    const parser = createSchemaParser();
    const schema = [{ type: 'text', key: 'a' }];
    const r1 = parser.parse(schema);
    parser.clearCache();
    const r2 = parser.parse(schema);
    expect(r1).not.toBe(r2);
  });

  it('does not cache results with errors', () => {
    const parser = createSchemaParser({ strictMode: true });
    // Bogus type causes error in strict mode (no auto-recovery)
    const schema = [{ type: 'unknown_xyz', key: 'a' }] as any;
    const r1 = parser.parse(schema);
    const r2 = parser.parse(schema);
    // Errors → no cache → re-parse on second call (different result instance)
    if (r1.errors.length > 0) {
      expect(r1).not.toBe(r2);
    }
  });

  it('benchmarks: 100 repeated parse calls with cache vs. cleared', () => {
    const parser = createSchemaParser();
    const schema = Array.from({ length: 50 }, (_, i) => ({
      type: 'text',
      key: `field_${i}`,
      label: `Field ${i}`
    }));

    // Warm-up
    parser.parse(schema);

    const cachedStart = performance.now();
    for (let i = 0; i < 100; i++) parser.parse(schema);
    const cachedDuration = performance.now() - cachedStart;

    parser.clearCache();
    const uncachedStart = performance.now();
    for (let i = 0; i < 100; i++) {
      parser.clearCache();
      parser.parse(schema);
    }
    const uncachedDuration = performance.now() - uncachedStart;

    // Cached version should be at least 5x faster (typically 50-100x)
    expect(cachedDuration).toBeLessThan(uncachedDuration / 5);
  });
});
