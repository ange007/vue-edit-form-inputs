import { describe, it, expect } from 'vitest';
import { useFormI18n, BUILTIN_VALIDATION_MESSAGES } from '../../../../src/composables/useFormI18n';

describe('useFormI18n — defaults', () => {
  it('defaults to en locale', () => {
    const i18n = useFormI18n();
    expect(i18n.locale.value).toBe('en');
  });

  it('respects initial locale option', () => {
    const i18n = useFormI18n({ locale: 'uk' });
    expect(i18n.locale.value).toBe('uk');
  });
});

describe('useFormI18n — t() translation', () => {
  it('returns built-in en message', () => {
    const i18n = useFormI18n({ locale: 'en' });
    expect(i18n.t('required')).toBe('This field is required');
  });

  it('returns built-in uk message', () => {
    const i18n = useFormI18n({ locale: 'uk' });
    expect(i18n.t('required')).toBe("Обов'язкове поле");
  });

  it('returns built-in ru/de/fr messages', () => {
    expect(useFormI18n({ locale: 'ru' }).t('email')).toContain('email');
    expect(useFormI18n({ locale: 'de' }).t('email')).toContain('E-Mail');
    expect(useFormI18n({ locale: 'fr' }).t('email')).toContain('email');
  });

  it('interpolates {0}, {1} params', () => {
    const i18n = useFormI18n({ locale: 'en' });
    expect(i18n.t('min', [10])).toBe('Minimum is 10');
    expect(i18n.t('required_if', ['status', 'active'])).toBe('Required when status is active');
  });

  it('returns key when neither locale nor fallback has it', () => {
    const i18n = useFormI18n({ locale: 'en' });
    expect(i18n.t('nonexistent_key')).toBe('nonexistent_key');
  });
});

describe('useFormI18n — fallback chain', () => {
  it('falls back to fallback locale when current missing message', () => {
    const i18n = useFormI18n({
      locale: 'es', // not built-in
      fallback: 'en',
      messages: { es: { custom: 'spanish only' } }
    });
    // 'required' missing in es, present in en fallback
    expect(i18n.t('required')).toBe('This field is required');
    expect(i18n.t('custom')).toBe('spanish only');
  });

  it('returns key when fallback also missing', () => {
    const i18n = useFormI18n({ locale: 'unknown', fallback: 'unknown' });
    expect(i18n.t('required')).toBe('required');
  });
});

describe('useFormI18n — setLocale', () => {
  it('switches locale reactively', () => {
    const i18n = useFormI18n({ locale: 'en' });
    expect(i18n.t('required')).toContain('required');
    i18n.setLocale('uk');
    expect(i18n.locale.value).toBe('uk');
    expect(i18n.t('required')).toContain('Обов');
  });
});

describe('useFormI18n — addMessages', () => {
  it('adds custom messages to a locale', () => {
    const i18n = useFormI18n({ locale: 'en' });
    i18n.addMessages('en', { custom_rule: 'custom message' });
    expect(i18n.t('custom_rule')).toBe('custom message');
  });

  it('overrides built-in message', () => {
    const i18n = useFormI18n({ locale: 'en' });
    i18n.addMessages('en', { required: 'CUSTOM REQUIRED' });
    expect(i18n.t('required')).toBe('CUSTOM REQUIRED');
  });

  it('adds new locale entirely', () => {
    const i18n = useFormI18n({ locale: 'es', fallback: 'en' });
    i18n.addMessages('es', { required: 'Requerido' });
    expect(i18n.t('required')).toBe('Requerido');
  });
});

describe('useFormI18n — messages option override', () => {
  it('overrides built-in via constructor option', () => {
    const i18n = useFormI18n({
      locale: 'en',
      messages: { en: { required: 'OVERRIDDEN' } }
    });
    expect(i18n.t('required')).toBe('OVERRIDDEN');
  });

  it('partial override keeps other built-in messages', () => {
    const i18n = useFormI18n({
      locale: 'en',
      messages: { en: { required: 'X' } }
    });
    expect(i18n.t('required')).toBe('X');
    expect(i18n.t('email')).toBe('Please enter a valid email'); // unchanged
  });
});

describe('useFormI18n — hasMessage', () => {
  it('detects built-in keys', () => {
    const i18n = useFormI18n({ locale: 'en' });
    expect(i18n.hasMessage('required')).toBe(true);
    expect(i18n.hasMessage('nonexistent')).toBe(false);
  });

  it('checks specific locale', () => {
    const i18n = useFormI18n({ locale: 'en' });
    expect(i18n.hasMessage('required', 'uk')).toBe(true);
    expect(i18n.hasMessage('required', 'unknown')).toBe(false);
  });
});

describe('BUILTIN_VALIDATION_MESSAGES', () => {
  it('exposes 4 built-in locales', () => {
    expect(Object.keys(BUILTIN_VALIDATION_MESSAGES).sort()).toEqual(['de', 'en', 'fr', 'uk']);
  });

  it('all 4 locales have same validation keys (parity check)', () => {
    // UI namespace keys (containing '.') are en-only by design — consumers
    // override via addMessages(). Parity check applies only to validation keys.
    const isValidationKey = (k: string) => !k.includes('.');
    const enValidationKeys = Object.keys(BUILTIN_VALIDATION_MESSAGES.en).filter(isValidationKey).sort();

    for (const loc of ['uk', 'de', 'fr']) {
      const locValidationKeys = Object.keys(BUILTIN_VALIDATION_MESSAGES[loc]).filter(isValidationKey).sort();

      expect(locValidationKeys).toEqual(enValidationKeys);
    }
  });
});
