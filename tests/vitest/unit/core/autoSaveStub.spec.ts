/**
 * efi-code-dead-files-and-stubs stage 5 - remove the autoSave stub.
 *
 * `autoSave`/`autoSaveDelay` were public options that did nothing but log
 * "Auto-saving data:" a few hundred milliseconds after the last change —
 * there is no persistence layer to save to, so the options and the
 * autoSaveData/cancelAutoSave stub in validationController.ts are dead.
 */
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

const SRC_ROOT = path.resolve(__dirname, '../../../../src');
const VALIDATION_CONTROLLER = path.resolve(SRC_ROOT, 'composables/internal/validationController.ts');

// Line-anchored so it only fires on a declaration (`autoSave?: boolean`), not on
// a property assignment such as `this.autoSave: ...` or `obj.autoSave: ...`.
const OPTION_RE = /^(\s*)(autoSave|autoSaveDelay)\??:/m;

function read(filePath: string): string {
  return fs.readFileSync(filePath, 'utf8');
}

function* srcFiles(root: string): Generator<string> {
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);

    if (entry.isDirectory()) {
      yield* srcFiles(full);
    } else if (/\.(ts|js|vue)$/.test(entry.name) && !/\.(d\.ts|test\.ts|spec\.ts)$/.test(entry.name)) {
      yield full;
    }
  }
}

describe('autoSave stub removed (stage 5)', () => {
  it('no file under src declares an autoSave or autoSaveDelay option', () => {
    const offenders: string[] = [];

    for (const file of srcFiles(SRC_ROOT)) {
      if (OPTION_RE.test(read(file))) {
        offenders.push(path.relative(SRC_ROOT, file));
      }
    }

    expect(offenders).toEqual([]);
  });

  it('validationController.ts no longer carries autoSaveData, cancelAutoSave or the Auto-saving data log', () => {
    const src = read(VALIDATION_CONTROLLER);

    expect(src).not.toContain('autoSaveData');
    expect(src).not.toContain('cancelAutoSave');
    expect(src).not.toContain('Auto-saving data');
    expect(src).not.toContain('autoSaveTimeout');
  });
});
