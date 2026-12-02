import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useMultiLang } from '../../../../src/composables/useMultiLang';

describe('console noise — empty translation', () => {
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;
  let logSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    errorSpy.mockRestore();
    logSpy.mockRestore();
  });

  it('does not warn when translation value is empty for current language', () => {
    const m = useMultiLang({
      modelValue: { en: 'Hello' },
      multiLang: true,
      currentLanguage: 'uk'
    });

    expect(m.translatedValue.value).toBe('');
    expect(warnSpy).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    expect(logSpy).not.toHaveBeenCalled();
  });
});
