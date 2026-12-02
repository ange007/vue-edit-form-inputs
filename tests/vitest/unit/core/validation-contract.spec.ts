import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ValidationEngine, createValidationEngine } from '../../../../src/core/ValidationEngine';

const VALID_ALPHA: Array<[string, string]> = [
  ['ПетренкоІванна', 'Cyrillic'],
  ['JoséMüllerÖlaf', 'accented Latin'],
  ['café', 'accented Latin, lowercase'],
  ['İstanbul', 'dotless capital I (U+0130)'],
  ['日本語', 'CJK'],
  ['ΩΣΔΎπ', 'Greek'],
  ['Ivan', 'ASCII letters']
];

const INVALID_ALPHA: Array<[string, string]> = [
  ['123', 'digits'],
  ['Иван1', 'Cyrillic + digit'],
  ['Ivan P.', 'punctuation'],
  ['Ivan Ivanov', 'space'],
  ['İstanbul-café', 'hyphen'],
  ['café9', 'accent + digit']
];

describe('ValidationEngine contract - unicode alpha and email TLD', () => {
  let engine: ValidationEngine;

  beforeEach(() => {
    engine = new ValidationEngine();
  });

  afterEach(() => {
    engine.destroy();
  });

  describe('alpha rule accepts Unicode letters', () => {
    it.each(VALID_ALPHA)('accepts %s (%s)', async (value, label) => {
      const result = await engine.validateValue(value, 'alpha');

      expect(result.valid, label).toBe(true);
    });

    it.each(INVALID_ALPHA)('rejects %s (%s)', async (value, label) => {
      const result = await engine.validateValue(value, 'alpha');

      expect(result.valid, label).toBe(false);
    });
  });

  describe('email rule rejects single-character TLD', () => {
    it('rejects a@b.c', async () => {
      const result = await engine.validateValue('a@b.c', 'email');

      expect(result.valid).toBe(false);
    });

    it('still accepts ordinary two+ character TLDs', async () => {
      const result = await engine.validateValue('ivan@example.com', 'email');

      expect(result.valid).toBe(true);
    });

    it('still accepts multi-label domains with two-char TLD', async () => {
      const result = await engine.validateValue('ivan+tag@sub.domain.io', 'email');

      expect(result.valid).toBe(true);
    });
  });

  describe('fresh engine via factory has the same contract', () => {
    it('rejects single-char TLD and accepts Cyrillic alpha', async () => {
      const fresh = createValidationEngine();

      expect((await fresh.validateValue('a@b.c', 'email')).valid).toBe(false);
      expect((await fresh.validateValue('Іван', 'alpha')).valid).toBe(true);

      fresh.destroy();
    });
  });
});
