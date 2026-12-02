/**
 * ARCH-8: the form's languages reach `required:all`, and the message names the missing ones.
 */
import { describe, it, expect } from 'vitest';
import { createValidationEngine } from '../../../../src/core/ValidationEngine';

const run = (engine: any, value: any, rules: any, schema: any = null) => engine.validateValue(value, rules, {}, schema);

describe('required:all with the form languages', () => {
  it('names the form languages the value misses', async () => {
    const engine = createValidationEngine();

    engine.setLangListProvider(() => ['en', 'uk', 'ru']);

    const result = await run(engine, { en: 'a', uk: 'b' }, 'required:all');

    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(['This field is required (RU)']);
  });

  it("without a form list the object's own keys decide, as before", async () => {
    const engine = createValidationEngine();

    expect((await run(engine, { en: 'a', uk: '' }, 'required:all')).errors).toEqual(['This field is required (UK)']);
    expect((await run(engine, { en: 'a', uk: 'b' }, 'required:all')).valid).toBe(true);
  });

  it("the rule params and the input's own languages win over the form list", async () => {
    const engine = createValidationEngine();

    engine.setLangListProvider(() => ['en', 'uk', 'ru']);

    expect((await run(engine, { en: 'a', uk: 'b' }, [{ name: 'required', params: ['all', 'en,uk'] }])).valid).toBe(
      true
    );
    expect(
      (
        await run(engine, { en: 'a', uk: 'b' }, 'required:all', {
          key: 'f',
          type: 'text',
          options: { availableLanguages: ['en', 'uk'] }
        })
      ).valid
    ).toBe(true);
  });

  it('plain required (any language) ignores the list', async () => {
    const engine = createValidationEngine();

    engine.setLangListProvider(() => ['en', 'uk', 'ru']);

    expect((await run(engine, { en: 'a' }, 'required')).valid).toBe(true);
    expect((await run(engine, { en: '', uk: '' }, 'required')).errors).toEqual(['This field is required']);
  });

  it('an explicit message of the schema is kept verbatim', async () => {
    const engine = createValidationEngine();

    engine.setLangListProvider(() => ['en', 'uk', 'ru']);

    const result = await run(engine, { en: 'a' }, [
      { name: 'required', params: ['all'], message: 'Fill every language' }
    ]);

    expect(result.errors).toEqual(['Fill every language']);
  });
});
