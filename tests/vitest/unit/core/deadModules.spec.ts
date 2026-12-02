import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const SRC_ROOT = path.resolve(__dirname, '../../../../src');

// Dead modules deleted by the efi-code-dead-files-and-stubs stages:
// stage 1 removed inputKeyUtils.ts, stage 2 removed the two JS schema builders,
// stage 3 removed commonSchemas.js; the pre-release cleanup removed the duplicate visibility/data utils, the duplicate component map and the dead meta registry. Any of them reappearing, or any live src
// module importing one, means a stage was reverted or a new importer crept in.
const DEAD_MODULES = [
  'components/utils/inputKeyUtils.ts',
  'utils/schemaBuilders.js',
  'utils/structureBuilders.js',
  'schemas/commonSchemas.js',
  'components/utils/visibilityUtils.ts',
  'components/utils/dataUtils.ts',
  'core/inputs/componentMap.ts',
  'core/meta/register-defaults.ts',
  'core/meta/InputMetaRegistry.ts',
  'components/structure/List/useDragReorder.ts'
];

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

// Import specifiers may or may not spell out the file extension — ESM style omits it,
// explicit-extension style does not — so the extension is matched but optional.
function importsDeadModule(source: string, stem: string): boolean {
  return new RegExp(
    `(?:from\\s*|require\\s*\\(\\s*|import\\s*\\(\\s*)['"][^'"]*\\b${stem}(?:\\.(?:js|ts|mjs|cjs))?['"]`
  ).test(source);
}

function srcFilesImportingDeadModule(stem: string): string[] {
  return walk(SRC_ROOT)
    .filter(file => importsDeadModule(fs.readFileSync(file, 'utf8'), stem))
    .map(file => path.relative(SRC_ROOT, file).split(path.sep).join('/'));
}

describe('deadModules (efi-code-dead-files-and-stubs)', () => {
  it('asserts all dead modules are absent from src', () => {
    for (const module of DEAD_MODULES) {
      const filePath = path.resolve(SRC_ROOT, module);

      expect(fs.existsSync(filePath), `${module} must not exist in src`).toBe(false);
    }
  });

  it('asserts no src module imports any dead module', () => {
    for (const module of DEAD_MODULES) {
      const stem = path.basename(module).replace(/\.(js|ts)$/, '');
      const importers = srcFilesImportingDeadModule(stem);

      expect(importers, `src modules importing ${module}`).toEqual([]);
    }
  });

  it('matches an import specifier whether or not it spells out the extension', () => {
    // Each form is checked on its own: a bare ESM specifier already matched the old
    // regex, so bundling it with the extension-carrying forms would mask the defect.
    const forms = (stem: string) => [
      `import a from '../schemas/${stem}'`,
      `import b from '../schemas/${stem}.js'`,
      `const c = require('../schemas/${stem}.ts')`,
      `const d = import('../schemas/${stem}.mjs')`,
      `const e = import('../schemas/${stem}.cjs')`
    ];

    for (const dead of DEAD_MODULES) {
      const stem = path.basename(dead).replace(/\.(js|ts)$/, '');

      for (const source of forms(stem)) {
        expect(importsDeadModule(source, stem), `${dead} <- ${source}`).toBe(true);
      }
    }
  });

  it('does not count a bare mention with no import/require/dynamic-import as a reference', () => {
    // The dead modules are named in comments, changelogs and this spec; only an actual
    // specifier keeps one of them alive.
    const source = [
      '// stage 3 removed commonSchemas.js',
      'const label = "inputKeyUtils"',
      'export { schemaBuilders }',
      '// structureBuilders was deleted in stage 2'
    ].join('\n');

    expect(importsDeadModule(source, 'commonSchemas')).toBe(false);
    expect(importsDeadModule(source, 'inputKeyUtils')).toBe(false);
    expect(importsDeadModule(source, 'schemaBuilders')).toBe(false);
    expect(importsDeadModule(source, 'structureBuilders')).toBe(false);
  });
});
