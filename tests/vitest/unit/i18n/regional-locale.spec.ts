/** A regional locale finds its base language ('uk-UA' -> 'uk') before the fallback language. */
import { describe, it, expect } from 'vitest';
import { useFormI18n } from '../../../../src/composables/useFormI18n';

describe('useFormI18n regional locales', () => {
  it('translates uk-UA with the Ukrainian messages', () => {
    const uk = useFormI18n({ locale: 'uk' });
    const regional = useFormI18n({ locale: 'uk-UA' });

    expect(regional.t('select.noOptions')).toBe(uk.t('select.noOptions'));
    expect(regional.t('select.noOptions')).not.toBe(useFormI18n().t('select.noOptions'));
    expect(regional.t('select.noOptions', undefined, 'uk-UA')).toBe(uk.t('select.noOptions'));
    expect(regional.hasMessage('select.noOptions')).toBe(true);
  });

  it('an exact regional entry wins over the base language, an unknown language falls back', () => {
    const i18n = useFormI18n({ locale: 'uk-UA', messages: { 'uk-UA': { 'select.noOptions': 'Regional' } } });

    expect(i18n.t('select.noOptions')).toBe('Regional');
    expect(useFormI18n({ locale: 'xx-YY' }).t('select.noOptions')).toBe(useFormI18n().t('select.noOptions'));
  });
});
