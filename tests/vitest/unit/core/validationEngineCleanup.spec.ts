import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

// efi-code-dead-files-and-stubs stage 6: ValidationEngine.ts must read its object helpers
// from the package (src/utils/object, no lodash) instead of a `window._` global, and all
// diagnostics must go through the shared Logger instead of raw console calls.
const SRC_FILE = path.resolve(__dirname, '../../../../src/core/ValidationEngine.ts');

describe('validationEngineCleanup (efi-code-dead-files-and-stubs s6)', () => {
  const source = fs.readFileSync(SRC_FILE, 'utf8');

  it('imports the internal object helpers by name (so a bundler tree-shakes them), not lodash', () => {
    expect(source).toContain("import { get } from '../utils/object';");
    expect(source).not.toContain('lodash');
  });

  it('does not fall back to the window._ global', () => {
    expect(source).not.toContain('window._');
    expect(source).not.toContain('globalThis._');
  });

  it('contains no console.* calls (active or commented)', () => {
    expect(source).not.toContain('console.');
  });
});
