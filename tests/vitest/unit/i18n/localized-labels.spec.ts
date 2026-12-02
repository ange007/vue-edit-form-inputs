/**
 * efi-35: labels, placeholders, help texts and option texts given per language
 * ({ en, uk }) are resolved, never rendered empty or as [object Object].
 *
 * Rule: the form's UI `locale` first, then the current content language, then 'en',
 * then the first key of the object.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';

import EditFormInputs from '../../../../src/components/EditFormInputs.vue';

const schema = [
  {
    type: 'text',
    key: 't',
    label: { en: 'Title', uk: 'Назва' },
    placeholder: { en: 'Enter', uk: 'Введіть' },
    helpText: { en: 'Help', uk: 'Довідка' },
    description: { en: 'About', uk: 'Про поле' }
  }
];

async function mountForm(props: Record<string, any> = {}, formSchema: any[] = schema) {
  const wrapper = mount(EditFormInputs, { props: { modelValue: {}, schema: formSchema, ...props } });

  await flushPromises();

  return wrapper;
}

const labelText = (w: any) => w.find('label.efi-label').text();
const placeholder = (w: any) => w.find('input').attributes('placeholder');

describe('localized labels and placeholders', () => {
  it('renders the label and placeholder in the UI locale', async () => {
    const wrapper = await mountForm({ locale: 'uk' });

    expect(labelText(wrapper)).toContain('Назва');
    expect(placeholder(wrapper)).toBe('Введіть');

    await wrapper.setProps({ locale: 'en' });
    await flushPromises();

    expect(labelText(wrapper)).toContain('Title');
    expect(placeholder(wrapper)).toBe('Enter');
  });

  it('updates the label when the locale changes on a mounted form', async () => {
    const wrapper = await mountForm({ locale: 'en' });

    expect(labelText(wrapper)).toContain('Title');

    await wrapper.setProps({ locale: 'uk' });
    await flushPromises();

    expect(labelText(wrapper)).toContain('Назва');
    expect(placeholder(wrapper)).toBe('Введіть');
  });

  it('resolves the help and description texts too', async () => {
    const wrapper = await mountForm({ locale: 'uk' });

    expect(wrapper.text()).toContain('Про поле');
    expect(wrapper.text()).not.toContain('[object Object]');
  });

  it('a language missing from the object falls back to en, never [object Object]', async () => {
    const wrapper = await mountForm({ locale: 'de' });

    expect(labelText(wrapper)).toContain('Title');
    expect(placeholder(wrapper)).toBe('Enter');
    expect(wrapper.text()).not.toContain('[object Object]');
  });

  it('falls back to the first key when neither the locale nor en is present', async () => {
    const wrapper = await mountForm({ locale: 'de' }, [
      { type: 'text', key: 't', label: { uk: 'Назва', ru: 'Название' }, placeholder: { uk: 'Введіть' } }
    ]);

    expect(labelText(wrapper)).toContain('Назва');
    expect(placeholder(wrapper)).toBe('Введіть');
  });

  it('uses the content language when the locale prop is empty', async () => {
    const wrapper = await mountForm({ isMultiLang: true, langList: ['en', 'uk'] } as any);

    expect(labelText(wrapper)).toContain('Title');

    (wrapper.vm as any).currentLang = 'uk';
    await flushPromises();

    expect(labelText(wrapper)).toContain('Назва');
  });

  it('still renders plain string labels and placeholders', async () => {
    const wrapper = await mountForm({ locale: 'uk' }, [
      { type: 'text', key: 't', label: 'Plain', placeholder: 'Type' }
    ]);

    expect(labelText(wrapper)).toContain('Plain');
    expect(placeholder(wrapper)).toBe('Type');
  });

  it('resolves per-language option texts of a select', async () => {
    const wrapper = await mountForm({ locale: 'uk' }, [
      { type: 'select', key: 's', label: 'S', items: [{ value: 'a', text: { en: 'Apple', uk: 'Яблуко' } }] }
    ]);

    expect(wrapper.find('option').text()).toBe('Яблуко');
  });
});
