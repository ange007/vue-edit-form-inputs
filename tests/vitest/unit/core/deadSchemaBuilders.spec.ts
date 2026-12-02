import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const SRC_ROOT = path.resolve(__dirname, '../../../../src');

const DELETED_MODULES = ['src/utils/schemaBuilders.js', 'src/utils/structureBuilders.js'];

// `src/schemas/commonSchemas.js` is dead in src (nothing imports it) and still names both
// builders; the follow-up stage `efi-code-dead-files-and-stubs-s3-delete-common-schemas` deletes
// that module, so its references are inert until then. Paths here are relative to SRC_ROOT,
// the basis the importer report prints.
const SCHEDULED_FOR_DELETION = ['schemas/commonSchemas.js'];

const IMPORT_SPECIFIER =
  /(?:\b(?:import|export)\s*['"][^'"]*(?:schemaBuilders|structureBuilders)[^'"]*['"]|(?:from\s*|require\s*\(\s*|import\s*\(\s*)['"][^'"]*(?:schemaBuilders|structureBuilders)[^'"]*['"])/;

function walk(dir: string, found: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      walk(full, found);
      continue;
    }

    if (/\.(js|ts|mjs|cjs|vue)$/.test(entry.name)) {
      found.push(full);
    }
  }

  return found;
}

function srcFilesImportingDeletedBuilders(): string[] {
  return walk(SRC_ROOT)
    .filter(file => IMPORT_SPECIFIER.test(fs.readFileSync(file, 'utf8')))
    .map(file => path.relative(SRC_ROOT, file).split(path.sep).join('/'));
}

describe('deadSchemaBuilders', () => {
  it('asserts schemaBuilders.js and structureBuilders.js are absent', () => {
    for (const module of DELETED_MODULES) {
      expect(fs.existsSync(path.resolve(SRC_ROOT, module.replace(/^src\//, '')))).toBe(false);
    }
  });

  it('asserts no live src module imports either deleted builder', () => {
    const importers = srcFilesImportingDeletedBuilders().filter(
      // Intentional exemption: only commonSchemas.js, already deleted by stage 3.
      file => !SCHEDULED_FOR_DELETION.includes(file)
    );

    expect(importers).toEqual([]);
  });

  it('asserts the module still holding the old imports is itself unreferenced in src', () => {
    for (const dead of SCHEDULED_FOR_DELETION) {
      const stem = path.basename(dead).replace(/\.js$/, '');
      // Only an import/require/dynamic-import specifier counts as a reference; a bare mention
      // (comment, this spec) does not keep a dead module alive.
      const importers = walk(SRC_ROOT).filter(file => {
        const source = fs.readFileSync(file, 'utf8');

        return new RegExp(`(?:from\\s*|require\\s*\\(\\s*|import\\s*\\(\\s*)['"][^'"]*${stem}[^'"]*['"]`).test(source);
      });

      expect(importers).toEqual([]);
    }
  });
});
