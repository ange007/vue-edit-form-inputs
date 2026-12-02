import { describe, it, expect, beforeEach } from 'vitest';
import { ValidationEngine, isValueRequired, isPlainObject } from '../../../src/core/ValidationEngine';
import { InputFactory } from '../../../src/core/InputFactory';
import type { TBaseFormInputSchema } from '../../../src/types/interfaces';

describe('ValidationEngine - required for objects and multilang values', () => {
  let engine: ValidationEngine;

  const requiredRule = { name: 'required', params: [] as Array<string | number | boolean | null | undefined> };

  beforeEach(() => {
    engine = new ValidationEngine();
  });

  describe('isEmptyValue-driven required behaviour for plain objects', () => {
    it('fails for an empty object {}', async () => {
      const result = await engine.validateValue({}, [requiredRule]);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('This field is required');
    });

    it('fails for a multilang object with every language empty', async () => {
      const result = await engine.validateValue({ en: '', uk: '' }, [requiredRule]);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('This field is required');
    });

    it('fails for a date-range {start:"", end:""}', async () => {
      const result = await engine.validateValue({ start: '', end: '' }, [requiredRule]);

      expect(result.valid).toBe(false);
    });

    it('fails when every value is whitespace or empty (nested included)', async () => {
      const whitespace = await engine.validateValue({ en: '   ', uk: '' }, [requiredRule]);
      const nested = await engine.validateValue({ en: { a: '' }, uk: null }, [requiredRule]);

      expect(whitespace.valid).toBe(false);
      expect(nested.valid).toBe(false);
    });

    it('passes when at least one language is filled', async () => {
      const one = await engine.validateValue({ en: '', uk: 'title' }, [requiredRule]);
      const other = await engine.validateValue({ start: '', end: '2026-10-28' }, [requiredRule]);

      expect(one.valid).toBe(true);
      expect(other.valid).toBe(true);
    });

    it('keeps the pre-existing semantics for scalars, arrays and null', async () => {
      const empty = ['x'].map(() => null);

      expect((await engine.validateValue(null, [requiredRule])).valid).toBe(false);
      expect((await engine.validateValue(undefined, [requiredRule])).valid).toBe(false);
      expect((await engine.validateValue('', [requiredRule])).valid).toBe(false);
      expect((await engine.validateValue('   ', [requiredRule])).valid).toBe(false);
      expect((await engine.validateValue([], [requiredRule])).valid).toBe(false);
      expect((await engine.validateValue('ok', [requiredRule])).valid).toBe(true);
      expect((await engine.validateValue(['a'], [requiredRule])).valid).toBe(true);
      // falsy-but-valid
      expect((await engine.validateValue(0, [requiredRule])).valid).toBe(true);
      expect(empty.length).toBe(1);
    });
  });

  describe('non-plain objects are filled values (regression from review 7f81255f)', () => {
    it('passes required for a File instance (zero own enumerable keys)', async () => {
      const file = new File(['abc'], 'file.txt', { type: 'text/plain' });

      expect(Object.keys(file)).toHaveLength(0);
      expect(isPlainObject(file)).toBe(false);
      expect((await engine.validateValue(file, [requiredRule])).valid).toBe(true);
    });

    it('passes required for Date, Blob and Error instances (toString tag is not [object Object])', async () => {
      const values: any[] = [new Date(2026, 9, 28), new Blob(['abc']), new Error('x')];

      for (const value of values) {
        const result = await engine.validateValue(value, [requiredRule]);

        expect(isPlainObject(value)).toBe(false);
        expect(result.valid).toBe(true);
      }
    });

    it('treats a class instance the same as a plain object of the same shape', async () => {
      class Wrapper {
        data = '';
      }

      // `[object Object]` cannot distinguish class instances from literals;
      // the guarantees are File/Date/Blob only. Filled instance stays filled.
      const filled = await engine.validateValue(Object.assign(new Wrapper(), { data: 'x' }), [requiredRule]);
      const empty = await engine.validateValue(new Wrapper(), [requiredRule]);

      expect(filled.valid).toBe(true);
      expect(empty.valid).toBe(false);
    });

    it('still treats Object.create(null) as a plain object (empty when keyless)', async () => {
      const bare = Object.create(null);

      expect(isPlainObject(bare)).toBe(true);
      expect((await engine.validateValue(bare, [requiredRule])).valid).toBe(false);
      expect((await engine.validateValue({ en: 'x' }, [requiredRule])).valid).toBe(true);
    });
  });

  describe('requiredAllLanguages', () => {
    it('via rule params `required:all` fails when a language is left empty', async () => {
      const partial = await engine.validateValue({ en: 'title', uk: '' }, [{ name: 'required', params: ['all'] }]);
      const complete = await engine.validateValue({ en: 'title', uk: 'заголовок' }, [
        { name: 'required', params: ['all'] }
      ]);
      const nothing = await engine.validateValue({ en: '', uk: '' }, [{ name: 'required', params: ['all'] }]);

      expect(partial.valid).toBe(false);
      expect(complete.valid).toBe(true);
      expect(nothing.valid).toBe(false);
    });

    it('via explicit language params `required:all,en,uk` scopes the all-languages check to those languages', async () => {
      const missingUk = await engine.validateValue({ en: 'title', uk: '' }, [
        { name: 'required', params: ['all', 'en', 'uk'] }
      ]);
      const extraKey = await engine.validateValue({ en: 'title', uk: 'заголовок', pl: '' }, [
        { name: 'required', params: ['all', 'en', 'uk'] }
      ]);

      expect(missingUk.valid).toBe(false);
      expect(extraKey.valid).toBe(true);
    });

    it('via explicit language params without `all` keeps any-one-filled semantics', async () => {
      const partial = await engine.validateValue({ en: 'title', uk: '' }, [{ name: 'required', params: ['en', 'uk'] }]);
      const empty = await engine.validateValue({ en: '', uk: '' }, [{ name: 'required', params: ['en', 'uk'] }]);

      expect(partial.valid).toBe(true);
      expect(empty.valid).toBe(false);
    });

    it('via input schema options (requiredAllLanguages + availableLanguages)', async () => {
      const schema: TBaseFormInputSchema = {
        type: 'text',
        key: 'title',
        options: { requiredAllLanguages: true, availableLanguages: ['en', 'uk'] } as any
      };

      const partial = await engine.validateValue({ en: 'title', uk: '' }, [requiredRule], undefined, schema);
      const complete = await engine.validateValue({ en: 'title', uk: 'заголовок' }, [requiredRule], undefined, schema);

      expect(partial.valid).toBe(false);
      expect(complete.valid).toBe(true);
    });

    it('via schema options falls back to the value keys when no languages are configured', async () => {
      const schema: TBaseFormInputSchema = {
        type: 'text',
        key: 'title',
        options: { requiredAllLanguages: true } as any
      };

      const partial = await engine.validateValue({ en: 'title', uk: '' }, [requiredRule], undefined, schema);

      expect(partial.valid).toBe(false);
    });

    it('fails when a configured language key is missing from the value entirely', async () => {
      const schema: TBaseFormInputSchema = {
        type: 'text',
        key: 'title',
        options: { requiredAllLanguages: true, availableLanguages: ['en', 'uk'] } as any
      };

      const missing = await engine.validateValue({ en: 'title' }, [requiredRule], undefined, schema);

      expect(missing.valid).toBe(false);
    });

    it('without requiredAllLanguages any one filled language passes', async () => {
      const schema: TBaseFormInputSchema = {
        type: 'text',
        key: 'title',
        options: { availableLanguages: ['en', 'uk'] } as any
      };

      const partial = await engine.validateValue({ en: 'title', uk: '' }, [requiredRule], undefined, schema);
      const empty = await engine.validateValue({ en: '', uk: '' }, [requiredRule], undefined, schema);

      expect(partial.valid).toBe(true);
      expect(empty.valid).toBe(false);
    });
  });

  describe('validateInput threads the input schema into the rule context', () => {
    const makeInput = (schema: TBaseFormInputSchema) =>
      ({
        getValidationRules: () => [{ name: 'required', params: [] }],
        toObject: () => schema
      }) as any;

    it('reads requiredAllLanguages from input.toObject().options', async () => {
      const input = makeInput({
        type: 'text',
        key: 'title',
        options: { requiredAllLanguages: true, availableLanguages: ['en', 'uk'] } as any
      });

      const partial = await engine.validateInput(input, { en: 'title', uk: '' });
      const complete = await engine.validateInput(input, { en: 'title', uk: 'заголовок' });

      expect(partial.valid).toBe(false);
      expect(complete.valid).toBe(true);
    });

    it('still fails an all-empty multilang value without any options', async () => {
      const input = makeInput({ type: 'text', key: 'title' });

      const result = await engine.validateInput(input, { en: '', uk: '' });

      expect(result.valid).toBe(false);
    });

    it('reads requiredAllLanguages from a real InputFactory-created input (schema options)', async () => {
      // Pins the contract to the real input shape: validateInput threads
      // input.toObject() into the rule context, so options.requiredAllLanguages
      // must come from the schema the factory was given.
      const factory = new InputFactory();
      const input = factory.createInput({
        type: 'text',
        key: 'title',
        validation: [requiredRule],
        options: { requiredAllLanguages: true, availableLanguages: ['en', 'uk'] }
      } as TBaseFormInputSchema);

      const partial = await engine.validateInput(input, { en: 'title', uk: '' });
      const complete = await engine.validateInput(input, { en: 'title', uk: 'заголовок' });

      expect(partial.valid).toBe(false);
      expect(complete.valid).toBe(true);
    });

    it("accepts the string form requiredAllLanguages: 'true' from JSON-sourced schema options", async () => {
      const factory = new InputFactory();
      const input = factory.createInput({
        type: 'text',
        key: 'title',
        validation: [requiredRule],
        options: { requiredAllLanguages: 'true', availableLanguages: ['en', 'uk'] }
      } as TBaseFormInputSchema);

      const partial = await engine.validateInput(input, { en: 'title', uk: '' });
      const complete = await engine.validateInput(input, { en: 'title', uk: 'заголовок' });

      expect(partial.valid).toBe(false);
      expect(complete.valid).toBe(true);
    });
  });

  describe('min/max keep skipping empty values with the new object semantics', () => {
    it('treats an all-empty object as skipped (valid) instead of crashing', async () => {
      const min = await engine.validateValue({ en: '', uk: '' }, [{ name: 'min', params: [5] }]);
      const max = await engine.validateValue({ en: '', uk: '' }, [{ name: 'max', params: [10] }]);

      expect(min.valid).toBe(true);
      expect(max.valid).toBe(true);
    });

    it('numeric limits still apply to scalar values', async () => {
      const below = await engine.validateValue(3, [{ name: 'min', params: [5] }]);
      const above = await engine.validateValue(7, [{ name: 'max', params: [5] }]);

      expect(below.valid).toBe(false);
      expect(above.valid).toBe(false);
    });
  });

  describe('isValueRequired (direct)', () => {
    it('covers the acceptance matrix from the task', () => {
      // red-before cases: all-empty plain objects
      expect(isValueRequired({})).toBe(false);
      expect(isValueRequired({ en: '', uk: '' })).toBe(false);
      expect(isValueRequired({ start: '', end: '' })).toBe(false);

      // any-one-filled passes
      expect(isValueRequired({ en: '', uk: 'title' })).toBe(true);

      // requiredAllLanguages
      expect(isValueRequired({ en: 'title', uk: '' }, { requiredAllLanguages: true })).toBe(false);
      expect(isValueRequired({ en: 'title', uk: 'x' }, { requiredAllLanguages: true })).toBe(true);
      expect(isValueRequired({ en: 'title', uk: '' }, { requiredAllLanguages: true, languages: ['en', 'uk'] })).toBe(
        false
      );

      // non-plain objects are always filled
      expect(isValueRequired(new Date())).toBe(true);
      expect(isValueRequired(new Blob(['x']))).toBe(true);

      // scalars unchanged
      expect(isValueRequired(null)).toBe(false);
      expect(isValueRequired('')).toBe(false);
      expect(isValueRequired('ok')).toBe(true);
      expect(isValueRequired([])).toBe(false);
      expect(isValueRequired([0])).toBe(true);
      expect(isValueRequired(0)).toBe(true);
    });
  });
});
