import { describe, it, expect } from 'vitest';
import { SRC, walk, styleBlocks, withoutVars, tokensFile, COLOUR_RE } from './helpers';

/**
 * GAP-7 ratchet: hard-coded colours in EFI's own styles (SFC <style> blocks and src/styles/*).
 *
 * A colour literal that is the FALLBACK of a `var(--efi-...)` does not count (that is how a token keeps
 * today's look); what counts is a literal that no token can reach. Comments and the tokens file do not count.
 * The number may go down. If it goes up, use a token (see src/styles/efi-tokens.css) instead of a literal.
 */
const MAX_HARD_CODED_COLOUR_LITERALS = 2;

describe('colour literal ratchet', () => {
  const found: Record<string, number> = {};
  let total = 0;

  for (const file of walk(SRC)) {
    if (file === tokensFile) {
      continue;
    }

    for (const block of styleBlocks(file)) {
      const n = (withoutVars(block).match(COLOUR_RE) || []).length;

      if (n) {
        found[file.slice(SRC.length + 1)] = (found[file.slice(SRC.length + 1)] || 0) + n;
        total += n;
      }
    }
  }

  it(`does not grow past ${MAX_HARD_CODED_COLOUR_LITERALS}`, () => {
    expect({ total, found }).toEqual({ total: expect.any(Number), found });
    expect(total).toBeLessThanOrEqual(MAX_HARD_CODED_COLOUR_LITERALS);
  });

  it('records the current count (lower the constant when it drops)', () => {
    expect(total).toBe(MAX_HARD_CODED_COLOUR_LITERALS);
  });
});
