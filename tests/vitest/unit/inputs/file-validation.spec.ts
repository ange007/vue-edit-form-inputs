import { describe, it, expect, beforeEach } from 'vitest';

import { isFileSizeValid, isFileTypeValid, validationRules } from '../../../../src/utils/helpers';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';

// ─── File validation helpers (isFileSizeValid / isFileTypeValid) ───────────
//
// Stage 1 of efi-feature-missing-inputs-s7: reusable validators exported from
// helpers.ts. Stage 2 wires them into FileInput (maxSize / acceptType props);
// these helpers are the rules it checks selected files with.

function makeFile(name: string, size: number, type = ''): File {
  const bytes = new Uint8Array(size);
  const blob = new Blob([bytes], { type });
  return new File([blob], name, { type });
}

function makeBlobLike(name: string, size: number, type = ''): File {
  // Object without a File constructor: the helpers must read `name`/`size`/`type`
  // duck-typing, not with `instanceof File` (plain objects can reach the rules
  // through engine validation and jsdom-free environments).
  return { name, size, type, lastModified: 0 } as unknown as File;
}

describe('isFileSizeValid helper', () => {
  it('accepts a file at or below the limit', () => {
    const file = makeFile('a.txt', 100);
    expect(isFileSizeValid(file, [100])).toBe(true);
    expect(isFileSizeValid(file, [101])).toBe(true);
    expect(isFileSizeValid(file, [1024])).toBe(true);
  });

  it('rejects an oversized file', () => {
    const file = makeFile('a.txt', 101);
    expect(isFileSizeValid(file, [100])).toBe(false);
  });

  it('coerces numeric strings (rule params arrive as strings from the parser)', () => {
    const file = makeFile('a.txt', 101);
    expect(isFileSizeValid(file, ['100'])).toBe(false);
    expect(isFileSizeValid(file, ['101'])).toBe(true);
  });

  it('ignores non-file values (required/empty is the job of other rules)', () => {
    expect(isFileSizeValid(null, [100])).toBe(true);
    expect(isFileSizeValid(undefined, [100])).toBe(true);
    expect(isFileSizeValid('', [100])).toBe(true);
  });

  it('accepts when no limit is configured (undefined / NaN maxSize)', () => {
    const file = makeFile('a.txt', 10 ** 7);
    expect(isFileSizeValid(file, undefined)).toBe(true);
    expect(isFileSizeValid(file, [])).toBe(true);
    expect(isFileSizeValid(file, ['nope'])).toBe(true);
  });

  it('reads size by duck typing, not instanceof File', () => {
    expect(isFileSizeValid(makeBlobLike('a.txt', 50), [100])).toBe(true);
    expect(isFileSizeValid(makeBlobLike('a.txt', 150), [100])).toBe(false);
  });

  it('is registered in validationRules as isFileSizeValid', () => {
    expect(typeof validationRules.isFileSizeValid).toBe('function');
    expect(validationRules.isFileSizeValid(makeFile('a.txt', 150), [100])).toBe(false);
    expect(validationRules.isFileSizeValid(makeFile('a.txt', 50), [100])).toBe(true);
  });
});

describe('isFileTypeValid helper', () => {
  it('accepts a file whose extension matches the accept list', () => {
    expect(isFileTypeValid(makeFile('photo.jpg', 0, 'image/jpeg'), ['.png', '.jpg'])).toBe(true);
    expect(isFileTypeValid(makeFile('photo.JPG', 0, 'image/jpeg'), ['.png', '.jpg'])).toBe(true);
  });

  it('rejects a file whose extension does not match', () => {
    expect(isFileTypeValid(makeFile('archive.zip', 0, 'application/zip'), ['.png', '.jpg'])).toBe(false);
    expect(isFileTypeValid(makeFile('no-extension', 0), ['.png', '.jpg'])).toBe(false);
  });

  it('accepts files with a matching MIME type', () => {
    expect(isFileTypeValid(makeFile('photo.jpg', 0, 'image/jpeg'), ['image/*'])).toBe(true);
    expect(isFileTypeValid(makeFile('photo.jpg', 0, 'image/jpeg'), ['image/jpeg', 'application/pdf'])).toBe(true);
  });

  it('rejects files with a disallowed MIME type', () => {
    expect(isFileTypeValid(makeFile('photo.jpg', 0, 'image/jpeg'), ['application/pdf'])).toBe(false);
  });

  it('treats the whole accept list as OR, one token as a plain match', () => {
    expect(isFileTypeValid(makeFile('photo.jpg', 0, 'image/jpeg'), '.jpg')).toBe(true);
    expect(isFileTypeValid(makeFile('doc.pdf', 0, 'application/pdf'), '.jpg, .pdf')).toBe(true);
    expect(isFileTypeValid(makeFile('doc.pdf', 0, 'application/pdf'), '.jpg')).toBe(false);
  });

  it('accepts * / */* / image/* wildcards', () => {
    expect(isFileTypeValid(makeFile('any.bin', 0, 'application/octet-stream'), ['*'])).toBe(true);
    expect(isFileTypeValid(makeFile('any.bin', 0, 'application/octet-stream'), ['*/*'])).toBe(true);
    expect(isFileTypeValid(makeFile('photo.jpg', 0, 'image/jpeg'), ['image/*'])).toBe(true);
    expect(isFileTypeValid(makeFile('doc.pdf', 0, 'application/pdf'), ['image/*'])).toBe(false);
  });

  it('accepts a type-less file by its extension when the list has only extension tokens', () => {
    expect(isFileTypeValid(makeFile('data.txt', 0), ['.txt'])).toBe(true);
    expect(isFileTypeValid(makeFile('data.bin', 0), ['.txt'])).toBe(false);
  });

  it('rejects a file it cannot judge (no type, no extension)', () => {
    expect(isFileTypeValid(makeFile('data', 0), ['.txt'])).toBe(false);
    expect(isFileTypeValid(makeFile('no-dots', 0), ['text/plain'])).toBe(false);
  });

  it('ignores non-file values (required/empty is the job of other rules)', () => {
    expect(isFileTypeValid(null, ['.png'])).toBe(true);
    expect(isFileTypeValid(undefined, ['.png'])).toBe(true);
    expect(isFileTypeValid('', ['.png'])).toBe(true);
  });

  it('accepts when no accept list is configured (empty/undefined/empty-string param)', () => {
    const file = makeFile('archive.zip', 0, 'application/zip');
    expect(isFileTypeValid(file, undefined)).toBe(true);
    expect(isFileTypeValid(file, [])).toBe(true);
    expect(isFileTypeValid(file, [''])).toBe(true);
  });

  it('reads name/type by duck typing, not instanceof File', () => {
    expect(isFileTypeValid(makeBlobLike('a.txt', 0, 'text/plain'), ['.txt'])).toBe(true);
    expect(isFileTypeValid(makeBlobLike('a.bin', 0, 'application/octet-stream'), ['.txt'])).toBe(false);
  });

  it('is registered in validationRules as isFileTypeValid', () => {
    expect(typeof validationRules.isFileTypeValid).toBe('function');
    expect(validationRules.isFileTypeValid(makeFile('a.txt', 0, 'text/plain'), ['text/plain'])).toBe(true);
    expect(validationRules.isFileTypeValid(makeFile('a.txt', 0, 'text/plain'), ['image/*'])).toBe(false);
  });
});

describe('file rules through the ValidationEngine (named rules)', () => {
  let engine: ValidationEngine;

  beforeEach(() => {
    engine = new ValidationEngine();
    // Register the package rules by their names, the way a host wires them in.
    engine.registerRule('isFileSizeValid', validationRules.isFileSizeValid as any, 'File is too large');
    engine.registerRule('isFileTypeValid', validationRules.isFileTypeValid as any, 'File type is not allowed');
  });

  it('is registered under the names isFileSizeValid and isFileTypeValid', () => {
    expect(engine.hasRule('isFileSizeValid')).toBe(true);
    expect(engine.hasRule('isFileTypeValid')).toBe(true);
  });

  it('accepts a valid file through the engine', async () => {
    const file = makeFile('photo.jpg', 1024, 'image/jpeg');
    const result = await engine.validateValue(file, [
      { name: 'isFileSizeValid', params: [2048] },
      { name: 'isFileTypeValid', params: ['.jpg'] }
    ]);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('rejects an oversized file through the engine', async () => {
    const result = await engine.validateValue(makeFile('photo.jpg', 3000, 'image/jpeg'), [
      { name: 'isFileSizeValid', params: [2048] }
    ]);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('File is too large');
  });

  it('rejects a disallowed type through the engine', async () => {
    const result = await engine.validateValue(makeFile('archive.zip', 10, 'application/zip'), [
      { name: 'isFileTypeValid', params: ['image/*'] }
    ]);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('File type is not allowed');
  });

  it('parses a joined rule string the same way', async () => {
    const file = makeFile('photo.jpg', 1024, 'image/jpeg');
    const ok = await engine.validateValue(file, 'isFileSizeValid:2048, isFileTypeValid:.jpg');
    expect(ok.valid).toBe(true);

    const oversized = await engine.validateValue(makeFile('photo.jpg', 9000, 'image/jpeg'), 'isFileSizeValid:2048');
    expect(oversized.valid).toBe(false);
  });
});
