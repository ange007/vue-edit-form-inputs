import fs from 'node:fs';
import path from 'node:path';

export const SRC = path.resolve(__dirname, '../../../../src');

export function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);

    if (e.isDirectory()) {
      walk(p, out);
    } else {
      out.push(p);
    }
  }

  return out;
}

/** The CSS of a source file: the whole file for .css/.scss, the <style> blocks of a .vue. Comments are removed. */
export function styleBlocks(file: string): string[] {
  const text = fs.readFileSync(file, 'utf8');
  let blocks: string[] = [];

  if (/\.(css|scss)$/.test(file)) {
    blocks = [text];
  } else if (file.endsWith('.vue')) {
    blocks = [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
  }

  return blocks.map(b => b.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''));
}

/** A style with every `var(...)` and token(...) (the SCSS read helper) removed: what is left is hard-coded. */
export function withoutVars(css: string): string {
  let out = '';
  let i = 0;

  while (i < css.length) {
    if (css.startsWith('var(', i) || css.startsWith('token(', i)) {
      let depth = 0;
      let j = css.indexOf('(', i);

      do {
        if (css[j] === '(') {
          depth++;
        } else if (css[j] === ')') {
          depth--;
        }

        j++;
      } while (j < css.length && depth > 0);

      i = j;
      continue;
    }

    out += css[i++];
  }

  return out;
}

export const tokensFile = path.join(SRC, 'styles/_tokens.scss');

export const COLOUR_RE = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/g;
