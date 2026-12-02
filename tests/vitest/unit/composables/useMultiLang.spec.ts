import { describe, it, expect } from 'vitest';
import { useMultiLang } from '../../../../src/composables/useMultiLang';

describe('useMultiLang', () => {
  describe('non-multilang mode', () => {
    it('returns plain modelValue as translatedValue', () => {
      const m = useMultiLang({ modelValue: 'hello', multiLang: false, currentLanguage: 'en' });
      expect(m.translatedValue.value).toBe('hello');
    });

    it('handleMultiLangInput passes value through unchanged', () => {
      const m = useMultiLang({ modelValue: 'a', multiLang: false, currentLanguage: 'en' });
      expect(m.handleMultiLangInput('b')).toBe('b');
    });

    it('isMultiLangValue returns false for any value when multiLang disabled', () => {
      const m = useMultiLang({ modelValue: { en: 'x' }, multiLang: false, currentLanguage: 'en' });
      expect(m.isMultiLangValue({ en: 'x' })).toBe(false);
    });

    it('translateItems is identity in non-multilang mode', () => {
      const m = useMultiLang({ modelValue: '', multiLang: false, currentLanguage: 'en' });
      const items = [{ label: 'A' }, { label: 'B' }];
      expect(m.translateItems(items)).toBe(items);
    });
  });

  describe('multilang mode', () => {
    it('returns value for currentLanguage from multilang object', () => {
      const m = useMultiLang({
        modelValue: { en: 'Hello', uk: 'Привіт' },
        multiLang: true,
        currentLanguage: 'uk'
      });
      expect(m.translatedValue.value).toBe('Привіт');
    });

    it('falls back to empty string when current lang missing in object', () => {
      const m = useMultiLang({
        modelValue: { en: 'Hello' },
        multiLang: true,
        currentLanguage: 'uk'
      });
      expect(m.translatedValue.value).toBe('');
    });

    it('isMultiLangValue identifies plain object as multilang shape', () => {
      const m = useMultiLang({ modelValue: { en: 'x' }, multiLang: true, currentLanguage: 'en' });
      expect(m.isMultiLangValue({ en: 'x' })).toBe(true);
      expect(m.isMultiLangValue('plain')).toBe(false);
      expect(m.isMultiLangValue(null)).toBe(false);
      expect(m.isMultiLangValue(['a'])).toBe(false);
    });

    it('handleMultiLangInput merges new value under currentLanguage key', () => {
      const m = useMultiLang({
        modelValue: { en: 'old', uk: 'старе' },
        multiLang: true,
        currentLanguage: 'uk'
      });
      const next = m.handleMultiLangInput('нове');
      expect(next).toEqual({ en: 'old', uk: 'нове' });
    });

    it('handleMultiLangInput creates fresh object when value is not multilang shape', () => {
      const m = useMultiLang({ modelValue: 'plain', multiLang: true, currentLanguage: 'en' });
      const next = m.handleMultiLangInput('hi');
      expect(next).toEqual({ en: 'hi' });
    });

    it('getValueForLanguage uses fallbackLanguage when target lang missing', () => {
      const m = useMultiLang({
        modelValue: { en: 'Hello' },
        multiLang: true,
        currentLanguage: 'en',
        fallbackLanguage: 'en'
      });
      expect(m.getValueForLanguage({ en: 'Hello' }, 'uk')).toBe('Hello');
    });

    it('languageOptions reflects availableLanguages', () => {
      const m = useMultiLang({
        modelValue: '',
        multiLang: true,
        currentLanguage: 'en',
        availableLanguages: ['en', 'uk']
      });
      expect(m.languageOptions.value).toEqual([
        { value: 'en', text: 'EN' },
        { value: 'uk', text: 'UK' }
      ]);
    });

    it('translateItems resolves labels per current language', () => {
      const m = useMultiLang({
        modelValue: '',
        multiLang: true,
        currentLanguage: 'uk'
      });
      const items = [{ label: { en: 'Apple', uk: 'Яблуко' } }, { label: { en: 'Banana', uk: 'Банан' } }];
      const out = m.translateItems(items as any);
      expect((out[0] as any).label).toBe('Яблуко');
      expect((out[1] as any).label).toBe('Банан');
    });
  });

  describe('language switching', () => {
    it('currentLang ref reflects currentLanguage option initially', () => {
      const m = useMultiLang({ modelValue: '', currentLanguage: 'uk' });
      expect(m.currentLang.value).toBe('uk');
    });

    it('languageSelectorPosition exposes provided position', () => {
      const m = useMultiLang({
        modelValue: '',
        currentLanguage: 'en',
        languageSelectorPosition: 'top'
      });
      expect(m.languageSelectorPosition.value).toBe('top');
    });
  });
});
