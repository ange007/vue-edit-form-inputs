/**
 * Dual declarations, run after `vue-tsc` (`npm run build:types`).
 *
 * `vue-tsc` writes `dist/types/**\/*.d.ts` with extensionless relative imports (`from './core/x'`).
 * Under TypeScript's `node16`/`nodenext` resolution a `.d.ts` is read as ESM or CJS by the nearest
 * package.json `type`, and an ESM file may not import without the file extension - so one set of
 * `.d.ts` cannot be right for both an `import` and a `require` of the package (publint and
 * arethetypeswrong call it "types are ambiguous" / "masquerading as CJS"; a default import of the
 * root, the Vue plugin, is typed wrong).
 *
 * This writes, next to every `x.d.ts`, an `x.d.mts` (imports end in `.mjs`) and an `x.d.cts`
 * (`.cjs`), and the `exports` map points `import` at the first and `require` at the second. The
 * plain `x.d.ts` stay for the legacy `types` field and `typesVersions` (node10 resolution).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typesDir = path.join(root, 'dist', 'types');

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      yield* walk(full);
    } else if (entry.name.endsWith('.d.ts')) {
      yield full;
    }
  }
}

// A relative specifier -> the same specifier with the file extension of the target declaration.
function withExtension(file, rawSpecifier, ext) {
  // tsc writes `.js` for some inferred types (`import("../index.js")`): the declaration is `index.d.ts`.
  const specifier = rawSpecifier.replace(/\.js$/, '');
  const target = path.resolve(path.dirname(file), specifier);

  if (fs.existsSync(`${target}.d.ts`)) {
    return `${specifier}.${ext}`;
  }

  if (fs.existsSync(path.join(target, 'index.d.ts'))) {
    return `${specifier.replace(/\/$/, '')}/index.${ext}`;
  }

  throw new Error(`${path.relative(root, file)}: cannot resolve "${specifier}" to a declaration`);
}

const RELATIVE = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}(?:\/[^"']*)?)\2/g;
let count = 0;

for (const file of [...walk(typesDir)]) {
  const source = fs.readFileSync(file, 'utf8');
  const base = file.slice(0, -'.d.ts'.length);

  for (const [ext, declExt] of [
    ['mjs', 'd.mts'],
    ['cjs', 'd.cts']
  ]) {
    const rewritten = source.replace(
      RELATIVE,
      (_all, lead, quote, specifier) => `${lead}${quote}${withExtension(file, specifier, ext)}${quote}`
    );

    fs.writeFileSync(`${base}.${declExt}`, rewritten);
  }

  count++;
}

console.log(`[emit-dual-types] ${count} declaration files -> .d.mts and .d.cts`);
