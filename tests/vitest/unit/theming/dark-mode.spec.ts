import { describe, it, expect } from 'vitest';
import { compiledEfiCssNoComments } from '../../helpers/compiledStyles';

/**
 * Dark mode: the colour tokens switch under `[data-theme="dark"]` (any ancestor of the form) and, as an opt-in,
 * under `@media (prefers-color-scheme: dark)` on `.efi-auto-dark`. Light is the fallback in every `var()`, so
 * a form with neither is unchanged.
 */
// one SCSS map generates the three blocks; the assertions read what the build ships (compiled src/styles/efi.scss)
const stripped = compiledEfiCssNoComments();
const DARK_SELECTORS = /^\.dark, [^{]*\{/m;

function declared(block: string): Record<string, string> {
  const out: Record<string, string> = {};

  for (const m of block.matchAll(/(--efi-[\w-]+)\s*:\s*([^;]+);/g)) {
    out[m[1]] = m[2].trim();
  }

  return out;
}

const mediaAt = stripped.indexOf('@media (prefers-color-scheme: dark)');
const dataTheme = declared(stripped.slice(stripped.indexOf('[data-theme="dark"] {'), mediaAt));
// the adapter token blocks follow the media block, so the block ends at its own closing brace
const mediaEnd = stripped.indexOf('\n}\n', mediaAt);
const auto = declared(stripped.slice(mediaAt, mediaEnd));

describe('dark mode tokens', () => {
  it('[data-theme="dark"] declares the whole colour palette and the colour scheme', () => {
    expect(Object.keys(dataTheme).filter(k => k.startsWith('--efi-color-')).length).toBeGreaterThanOrEqual(35);
    expect(stripped).toMatch(/\[data-theme="dark"\]\s*\{\s*color-scheme:\s*dark;/);

    for (const t of [
      '--efi-color-surface',
      '--efi-color-text',
      '--efi-color-border',
      '--efi-color-primary',
      '--efi-color-danger'
    ]) {
      expect(dataTheme[t], t).toBeTruthy();
    }
  });

  it('the dark surface is dark and the dark text is light (contrast sanity)', () => {
    const lum = (hex: string) => {
      const n = parseInt(hex.slice(1), 16);

      return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
    };

    expect(lum(dataTheme['--efi-color-surface'])).toBeLessThan(0.25);
    expect(lum(dataTheme['--efi-color-text'])).toBeGreaterThan(0.75);
    expect(lum(dataTheme['--efi-color-text-muted'])).toBeGreaterThan(0.5);
  });

  it('.efi-auto-dark carries the same palette, only under prefers-color-scheme: dark', () => {
    expect(auto).toEqual(dataTheme);
    expect(stripped.slice(0, mediaAt)).not.toContain('.efi-auto-dark');
  });

  it('the light values are the fallbacks: nothing is declared on :root, so a form with no theme is unchanged', () => {
    expect(stripped).not.toMatch(/:root/);
    // the only rule before the dark palette is the nested light reset (it needs a dark ancestor)
    const before = stripped
      .slice(0, stripped.search(DARK_SELECTORS))
      .replace(/^\s*:is\(\.dark[^{]*\{[^}]*\}/, '')
      .trim();

    expect(before).toBe('');
  });

  it('a nested light theme resets every dark colour token to initial, only under a dark ancestor', () => {
    const m = stripped.match(/^\s*(:is\(\.dark[^{]*)\{([^}]*)\}/);

    expect(m).toBeTruthy();
    expect(m![1]).toMatch(/\[data-bs-theme="light"\], \.v-theme--light, \[data-theme="light"\]/);
    expect(m![2]).toContain('color-scheme: light');

    const reset = declared(m![2]);

    for (const t of Object.keys(dataTheme)) {
      expect(reset[t], t).toBe('initial');
    }
  });

  it('the palette is declared once, for every dark switch of the supported hosts', () => {
    const selectors = (stripped.match(DARK_SELECTORS) ?? [''])[0];

    for (const sel of ['[data-theme="dark"]', '[data-bs-theme="dark"]', '.v-theme--dark', '.dark']) {
      expect(selectors).toContain(sel);
    }
  });
});
