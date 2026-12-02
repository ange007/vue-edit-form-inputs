/**
 * SelectInput's empty-list text used to be a hardcoded English literal
 * ('No options available') baked into the noOptionsText prop default.
 *
 * Stage 5 of efi-i18n-hardcoded-strings-and-langs moves it into the locale
 * table: getEFITexts(locale).select.noOptions (en + uk), with an explicit
 * noOptionsText prop still winning.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import SelectInput from '../../../../src/components/inputs/select/index.vue';
import { waitFor } from '../../helpers/waitFor';

const OPTIONS = [
  { value: 'a', text: 'Apple' },
  { value: 'b', text: 'Banana' }
];

function mountSelect(locale?: string, props: Record<string, any> = {}) {
  return mount(SelectInput, {
    props: {
      modelValue: null,
      items: [],
      searchable: true,
      ...(locale ? { locale } : {}),
      ...props
    }
  });
}

async function emptyText(wrapper: any): Promise<string> {
  await waitFor(() => wrapper.find('.ss-control').exists());
  await wrapper.find('.ss-control').trigger('mousedown');
  await wrapper.find('input.ss-filter').setValue('zzz');

  return wrapper.find('.ss-no-results').text();
}

describe('SelectInput — empty options text follows getEFITexts(locale)', () => {
  it('uk mount shows the Ukrainian empty text, not the English literal', async () => {
    const wrapper = mountSelect('uk');

    expect(await emptyText(wrapper)).toBe('Немає доступних варіантів');
    expect(wrapper.text()).not.toContain('No options available');
  });

  it('uk mount resolves the locale from options.locale too', async () => {
    const wrapper = mountSelect(undefined, { options: { locale: 'uk' } });

    expect(await emptyText(wrapper)).toBe('Немає доступних варіантів');
  });

  it('en mount shows the English empty text', async () => {
    const wrapper = mountSelect('en');

    expect(await emptyText(wrapper)).toBe('No options available');
  });

  it('no locale falls back to the English default', async () => {
    const wrapper = mountSelect();

    expect(await emptyText(wrapper)).toBe('No options available');
  });

  it('unknown locale falls back to the English default', async () => {
    const wrapper = mountSelect('ja');

    expect(await emptyText(wrapper)).toBe('No options available');
  });

  it('an explicit noOptionsText prop still wins', async () => {
    const wrapper = mountSelect('uk', { noOptionsText: 'Нічого не знайдено' });

    expect(await emptyText(wrapper)).toBe('Нічого не знайдено');
    expect(wrapper.text()).not.toContain('Немає доступних варіантів');
  });

  it('locale prop wins over options.locale', async () => {
    const wrapper = mountSelect('en', { options: { locale: 'uk' } });

    expect(await emptyText(wrapper)).toBe('No options available');
  });

  it('no longer defaults noOptionsText to the English literal', () => {
    const wrapper = mountSelect('uk');

    expect((wrapper.props() as any).noOptionsText).toBe('');
  });

  it('still renders options when the list is not empty', async () => {
    const wrapper = mountSelect('uk', { items: OPTIONS });

    await wrapper.find('.ss-control').trigger('mousedown');

    expect(wrapper.findAll('li.ss-option').length).toBe(2);
    expect(wrapper.find('.ss-no-results').exists()).toBe(false);
  });
});
