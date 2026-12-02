import { describe, it, expect } from 'vitest';
import { en, uk, de, fr } from '../../../../src/i18n/messages';
import { BUILTIN_VALIDATION_MESSAGES } from '../../../../src/composables/useFormI18n';

describe('built-in messages', () => {
  const reference = Object.keys(en).sort();

  it.each([
    ['uk', uk],
    ['de', de],
    ['fr', fr]
  ])('%s has exactly the keys of en', (_name, messages) => {
    expect(Object.keys(messages).sort()).toEqual(reference);
  });

  it('are exported as one map of the four locales', () => {
    expect(Object.keys(BUILTIN_VALIDATION_MESSAGES).sort()).toEqual(['de', 'en', 'fr', 'uk']);
  });
});
