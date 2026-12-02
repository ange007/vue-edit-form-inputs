/**
 * A native `type="number"` control only accepts a dot-decimal string with no grouping: a locale-formatted value ("1,5",
 * "1.234,5") rendered blank. The raw number goes into it whatever the locale (also inside a section, where the form's
 * locale reaches the nested field).
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import { mountForm } from '../../helpers/mountForm';
import NumberInput from '../../../../src/components/inputs/number/index.vue';

describe.each([1.5, 1234.5])('native number %s', value => {
  it('is shown in a section of a form in the uk locale', async () => {
    const wrapper = await mountForm(
      [{ type: 'section', key: 'box', inputs: [{ type: 'number', key: 'n', label: 'N' }] }],
      { modelValue: { n: value }, locale: 'uk', uiAdapter: 'native' }
    );
    const input = wrapper.element.querySelector('input[type="number"]') as HTMLInputElement;

    expect(input.value).toBe(String(value));
  });

  it.each(['uk', 'de-DE', 'fr'])('is shown by the standalone component in %s', async locale => {
    const wrapper = mount(NumberInput, { props: { modelValue: value, locale, adapter: 'native' } });

    await wrapper.vm.$nextTick();

    expect((wrapper.find('input').element as HTMLInputElement).value).toBe(String(value));
  });
});

describe('native number with a currency affix', () => {
  it('is a text input showing the locale format, and reads it back', async () => {
    const wrapper = mount(NumberInput, {
      props: { modelValue: 1234.5, locale: 'de-DE', adapter: 'native', currencySuffix: ' €' }
    });
    const input = wrapper.find('input');

    expect(input.attributes('type')).toBe('text');
    expect((input.element as HTMLInputElement).value).toBe('1.234,5 €');

    await input.setValue('2.000,25 €');

    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2000.25]);
  });
});
