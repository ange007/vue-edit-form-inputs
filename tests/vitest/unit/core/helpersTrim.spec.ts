/**
 * efi-code-dead-files-and-stubs stage 4 - trim the lodash re-wrappers.
 *
 * src/utils/helpers.ts used to be a lodash re-wrapper layer: ten objects
 * (objectUtils, arrayUtils, stringUtils, numberUtils, dateUtils,
 * validationUtils, domUtils, eventUtils, colorUtils, fileUtils) that each just
 * called a lodash function with the arguments passed straight through. Nothing
 * in src imported them, and the only thing that built them into a shape was
 * the `utils` aggregate in src/utils/index.ts, which nothing consumes either.
 *
 * Only extractSchemaDefaults survives: it is real logic (walks a schema tree
 * and derives default values) and it is exported from the public entry
 * (src/index.ts) and consumed by apps (host app components).
 *
 * This spec is source-text based (no .vue import). It guards the two structural promises of the trim:
 * the re-wrappers stay gone, and src/index.ts keeps exporting only what lives.
 */
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const SRC_ROOT = path.resolve(__dirname, '../../../../src');
const HELPERS_PATH = path.resolve(SRC_ROOT, 'utils/helpers.ts');
const INDEX_PATH = path.resolve(SRC_ROOT, 'index.ts');
const UTILS_INDEX_PATH = path.resolve(SRC_ROOT, 'utils/index.ts');

// The lodash re-wrapper objects that stage 4 deleted. `Any` matches the
// declaration itself, so a re-introduced `const domUtils` fails too.
const REWRAPPERS = [
  'objectUtils',
  'arrayUtils',
  'stringUtils',
  'numberUtils',
  'dateUtils',
  'validationUtils',
  'domUtils',
  'eventUtils',
  'colorUtils',
  'fileUtils'
];

function read(filePath: string): string {
  return fs.readFileSync(filePath, 'utf8');
}

function* srcFiles(root: string): Generator<string> {
  if (!fs.existsSync(root)) {
    return;
  }

  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);

    if (entry.isDirectory()) {
      yield* srcFiles(full);
      continue;
    }

    if (/\.(js|ts|mjs|cjs|vue)$/.test(entry.name)) {
      yield full;
    }
  }
}

describe('helpersTrim (efi-code-dead-files-and-stubs stage 4)', () => {
  it('keeps helpers.ts as the single surviving helper module', () => {
    expect(fs.existsSync(HELPERS_PATH)).toBe(true);
  });

  it('defines none of the lodash re-wrapper objects in helpers.ts', () => {
    const source = read(HELPERS_PATH);

    for (const name of REWRAPPERS) {
      expect(new RegExp(`export\\s+const\\s+${name}\\b`).test(source), `helpers.ts must not declare ${name}`).toBe(
        false
      );
    }
  });

  it('no longer mentions any re-wrapper anywhere in helpers.ts', () => {
    const source = read(HELPERS_PATH);

    for (const name of REWRAPPERS) {
      expect(source.includes(name), `helpers.ts must not reference ${name}`).toBe(false);
    }
  });

  it('keeps extractSchemaDefaults, the one function with a real importer', () => {
    const source = read(HELPERS_PATH);

    expect(/export\s+function\s+extractSchemaDefaults\b/.test(source)).toBe(true);
  });

  it('imports nothing from lodash, so the re-wrapper layer needs no dependency', () => {
    expect(/^\s*import\s+.*from\s+['"]lodash['"]/m.test(read(HELPERS_PATH))).toBe(false);
  });

  it('no src module imports a deleted re-wrapper by name', () => {
    // The barrel's `utils` aggregate and initUtils() went with the re-wrappers (they broke
    // `npm run build:lib` from 2026-11-01): no file, the barrel included, names one any more.
    const importers: string[] = [];
    const FOLLOW_UPS: string[] = [];

    for (const name of REWRAPPERS) {
      const re = new RegExp(`import[\\s\\S]{0,400}?\\b${name}\\b|\\b${name}\\b\\s*[,}]`);

      for (const file of srcFiles(SRC_ROOT)) {
        const rel = path.relative(SRC_ROOT, file).split(path.sep).join('/');

        if (file === HELPERS_PATH || FOLLOW_UPS.includes(rel)) {
          continue;
        }

        if (re.test(fs.readFileSync(file, 'utf8'))) {
          importers.push(rel);
        }
      }
    }

    expect(importers).toEqual([]);
  });

  it('the utils barrel names no deleted re-wrapper (the lib build resolves every import)', () => {
    const source = read(UTILS_INDEX_PATH);

    for (const name of REWRAPPERS) {
      expect(new RegExp(`\\b${name}\\b`).test(source), `src/utils/index.ts must not name ${name}`).toBe(false);
    }
  });

  it('does not export the deleted re-wrappers from the public entry', () => {
    const source = read(INDEX_PATH);

    for (const name of REWRAPPERS) {
      expect(source.includes(name), `src/index.ts must not export ${name}`).toBe(false);
    }
  });

  it('exports extractSchemaDefaults from the public entry (consumer API)', () => {
    const source = read(INDEX_PATH);

    expect(/export\s*\{[^}]*\bextractSchemaDefaults\b[^}]*\}\s*from\s*['"]\.\/utils\/helpers['"]/.test(source)).toBe(
      true
    );
  });

  it('keeps the utils barrel exportable (errorHandler) for the composable', () => {
    // useEditFormInputs.ts imports errorHandler from '../utils'; the barrel
    // must keep exporting it, which `export * from './helpers'` alone no longer
    // does now that helpers.ts is trimmed.
    const source = read(UTILS_INDEX_PATH);

    expect(/export\s+const\s+errorHandler\b|export\s*\{[^}]*\berrorHandler\b/.test(source)).toBe(true);
  });
});
