import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

/**
 * efi-code-dead-files-and-stubs stage 7 - drop the unused debouncedValidate timer.
 *
 * FormStore used to build a `_.debounce(this._validateForm, 300)` in the constructor
 * and cancel it in destroy(). Nothing in src ever called the debounced wrapper -
 * validation runs through the immediate validateForm()/_validateForm() path - so the
 * timer only held a pending call nobody asked for and made destroy() depend on it.
 */
const SRC_FILE = path.resolve(__dirname, '../../../../src/core/FormStore.ts');

describe('formStoreCleanup (efi-code-dead-files-and-stubs s7)', () => {
  const source = fs.readFileSync(SRC_FILE, 'utf8');

  it('no longer declares or creates a debouncedValidate timer', () => {
    expect(source).not.toContain('debouncedValidate');
    expect(source).not.toMatch(/_.debounce\s*\(/);
  });

  it('keeps the immediate validateForm path', () => {
    expect(source).toMatch(/async validateForm\(\)/);
    expect(source).toMatch(/private async _validateForm\(\)/);
  });

  it('keeps subscribe/notify intact for consumers', () => {
    expect(source).toMatch(/subscribe\s*\(/);
    expect(source).toMatch(/_notifySubscribers\s*\(/);
  });

  it('still clears subscribers on destroy', () => {
    expect(source).toMatch(/this\.subscribers\.clear\(\)/);
  });
});
