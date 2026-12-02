import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { SRC, walk, styleBlocks, tokensFile } from './helpers';
import { compiledEfiCssNoComments } from '../../helpers/compiledStyles';

// the token reference table lives in the source partial; the palettes are read from the compiled stylesheet
const tokensCss = fs.readFileSync(tokensFile, 'utf8');
const css = compiledEfiCssNoComments();

/** The declarations of the block opened by `selector {` (the first one in the file). */
function blockOf(source: string, selector: string): Record<string, string> {
  const start = source.indexOf(selector + ' {');

  if (start < 0) {
    return {};
  }

  const body = source.slice(start + selector.length + 2, source.indexOf('}', start));
  const out: Record<string, string> = {};

  for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    out[m[1]] = m[2].trim();
  }

  return out;
}

const dark = blockOf(css, '[data-theme="dark"]');
const autoDark = blockOf(css.slice(css.indexOf('@media (prefers-color-scheme: dark)')), '.efi-auto-dark');

/** Every `--efi-color-*` and other `--efi-*` token a style reads, with whether it has a fallback. */
function usedTokens(): { token: string; file: string; fallback: boolean }[] {
  const out: { token: string; file: string; fallback: boolean }[] = [];

  for (const file of walk(SRC)) {
    if (file === tokensFile) {
      continue;
    }

    for (const block of styleBlocks(file)) {
      for (const m of block.matchAll(/var\(\s*(--efi-[\w-]+)\s*([,)])/g)) {
        out.push({ token: m[1], file: path.relative(SRC, file), fallback: m[2] === ',' });
      }

      // the SCSS read helper of a mapped colour token (_mixins.scss)
      for (const m of block.matchAll(/\btoken\(\s*(color-[\w-]+)\s*,/g)) {
        out.push({ token: '--efi-' + m[1], file: path.relative(SRC, file), fallback: true });
      }
    }
  }

  return out;
}

describe('EFI design tokens', () => {
  it('the tokens partial documents the token families', () => {
    for (const family of [
      '--efi-color-',
      '--efi-radius',
      '--efi-spacing-',
      '--efi-font-',
      '--efi-border-',
      '--efi-focus-ring'
    ]) {
      expect(tokensCss, family).toContain(family);
    }
  });

  it('every colour token the styles read has a dark value', () => {
    const colours = [
      ...new Set(
        usedTokens()
          .map(u => u.token)
          .filter(t => t.startsWith('--efi-color-'))
      )
    ];

    expect(colours.length).toBeGreaterThan(15);

    for (const t of colours) {
      expect(dark[t], `${t} missing from [data-theme="dark"]`).toBeTruthy();
    }
  });

  it('no style reads a token without a fallback (the light look is the fallback)', () => {
    const bare = usedTokens().filter(u => !u.fallback && !/^--efi-(color-focus-ring|visual)/.test(u.token));

    expect(bare).toEqual([]);
  });

  it('applies tokens in the form shell, the native adapters and the structure components', () => {
    const read = (f: string) => fs.readFileSync(path.join(SRC, f), 'utf8');

    expect(read('components/EditFormInputs.vue')).toContain('var(--efi-color-required, #b02a37)');
    expect(read('styles/_alerts-cards.scss')).toContain('token(color-danger-soft, #f8d7da)');
    expect(read('components/structure/List/adapters/native.vue')).toContain('var(--efi-color-border,');
    // The rich-text fallback textarea takes its token-driven look from the shell's text control
    expect(read('components/inputs/rich-text/index.vue')).toContain("sc('efi-control')");
    expect(read('components/inputs/code/index.vue')).toContain('var(--efi-font-family-mono,');
  });

  it('every dark value is a real value and the opt-in class carries the same palette', () => {
    expect(Object.keys(dark).length).toBeGreaterThan(30);
    expect(dark['--efi-color-surface']).not.toBe(dark['--efi-color-text']);
    expect(autoDark).toEqual(dark);
  });

  it('dark mode is opt-in under the media query: the plain selector is not inside it', () => {
    const compiled = compiledEfiCssNoComments();
    const media = compiled.indexOf('@media (prefers-color-scheme: dark)');
    const plain = compiled.indexOf('[data-theme="dark"] {');

    expect(plain).toBeGreaterThan(-1);
    expect(plain).toBeLessThan(media);
    expect(compiled.slice(media)).toContain('.efi-auto-dark');
    expect(compiled).not.toMatch(/:root\s*\{/);
  });
});

describe('the Theming section of the README', () => {
  const readme = fs.readFileSync(path.resolve(SRC, '../README.md'), 'utf8');
  const documented = [...tokensCss.matchAll(/^ \*   (--efi-[\w-]+)\s/gm)].map(m => m[1]);

  it('lists every documented token of the tokens partial', () => {
    expect(documented.length).toBeGreaterThan(50);

    const missing = documented.filter(t => !readme.includes(`\`${t}\``));

    expect(missing).toEqual([]);
  });

  it('documents the dark switches, RTL and the engine registries', () => {
    expect(readme).toContain('## Theming');
    expect(readme).toContain('data-theme="dark"');
    expect(readme).toContain('efi-auto-dark');
    expect(readme).toContain('dir="rtl"');
    expect(readme).toContain('registerEditorEngine');
    expect(readme).toContain('registerMapEngine');
  });

  it('every token the styles read is documented', () => {
    const used = [...new Set(usedTokens().map(u => u.token))].filter(
      // --efi-host-color-* are the adapter's internal defaults, not a public token
      t => !/^--efi-(fg|bg|border|muted|surface|accent|accent-soft|host-color-[\w-]+)$/.test(t)
    );
    const undocumented = used.filter(t => !documented.includes(t));

    expect(undocumented).toEqual([]);
  });
});
