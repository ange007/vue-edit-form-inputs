/**
 * efi-37: a MultiLangSection reads only its own key. When the record has no value under the
 * section's key yet, it must start from empty per-language objects, never copy the sibling
 * multi_lang fields of the parent record into every language of the section.
 */
import { describe, it, expect } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';

import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import MultiLangSection from '../../../../src/components/structure/MultiLangSection/index.vue';
import { waitFor } from '../../helpers/waitFor';

const schema = [
  { type: 'text', key: 'title', label: 'Title', options: { multi_lang: true } },
  {
    type: 'multilang-section',
    key: 'seo',
    label: 'SEO',
    inputs: [{ type: 'text', key: 'title', label: 'SEO title' }]
  }
];

const settle = async () => {
  await flushPromises();
  await new Promise(resolve => setTimeout(resolve, 150));
  await flushPromises();
};

const mountForm = async (modelValue: Record<string, any>) => {
  const wrapper = mount(EditFormInputs as any, {
    props: { modelValue, schema, langList: ['en', 'uk'] },
    attachTo: document.body
  });

  await waitFor(() => wrapper.findComponent(MultiLangSection).exists());
  await settle();

  return wrapper;
};

const makeSectionInput = (key: string | null, flat?: boolean) => ({
  getKey: () => key,
  getLabel: () => 'S',
  getOption: (name: string, fallback: any = undefined) => (name === 'flat' && flat !== undefined ? flat : fallback),
  getType: () => 'multilang-section',
  toObject: () => ({ key, inputs: [], type: 'multilang-section' }),
  isStructure: () => true,
  isDisabled: () => false,
  hasErrors: () => false,
  inputs: []
});

describe('MultiLangSection isolation', () => {
  it('does not copy the sibling multi_lang field into the section', async () => {
    const wrapper = await mountForm({ title: { en: 'x' } });
    const section = wrapper.findComponent(MultiLangSection);

    expect(section.exists()).toBe(true);

    const data = (section.vm as any).currentData;

    // Nothing under seo yet: no language of the section holds the sibling's title.
    expect(data?.en?.title).toBeUndefined();
    expect(data?.uk?.title).toBeUndefined();
    expect(JSON.stringify(data)).not.toContain('"x"');

    // The section's own field is empty.
    const sectionInput = section.find('input');

    expect((sectionInput.element as HTMLInputElement).value).toBe('');

    // The form did not write anything into seo on mount.
    const emitted = (wrapper.emitted('update:modelValue') || []) as any[][];

    for (const [model] of emitted) {
      expect(model.seo?.en?.title).toBeUndefined();
    }
  });

  it('writes under seo only after the user types in the section', async () => {
    const wrapper = await mountForm({ title: { en: 'x' } });
    const section = wrapper.findComponent(MultiLangSection);

    await section.find('input').setValue('SEO title');
    await settle();

    const emitted = (wrapper.emitted('update:modelValue') || []) as any[][];
    const last = emitted[emitted.length - 1]?.[0];

    expect(last.seo.en.title).toBe('SEO title');
    expect(last.seo.uk?.title).toBeUndefined();
    // The top-level multi_lang field is untouched.
    expect(last.title).toEqual({ en: 'x' });
  });

  it('still reads its own key when the record has it', async () => {
    const wrapper = await mountForm({ title: { en: 'x' }, seo: { en: { title: 'own en' }, uk: { title: 'own uk' } } });
    const section = wrapper.findComponent(MultiLangSection);

    expect((section.vm as any).currentData).toMatchObject({ en: { title: 'own en' }, uk: { title: 'own uk' } });
  });

  it('a keyless section is flat by nature and still reads the flat record', () => {
    const wrapper = mount(MultiLangSection as any, {
      props: {
        modelValue: { section_title: { en: 'EN', uk: 'UK' } },
        input: makeSectionInput(null),
        options: { langList: ['en', 'uk'] }
      },
      global: { stubs: { EditFormInputs: true } }
    });

    expect((wrapper.vm as any).currentData).toEqual({ en: { section_title: 'EN' }, uk: { section_title: 'UK' } });
  });

  it('a keyed section reads the flat record only when it is explicitly flat', () => {
    const record = { title: { en: 'x' } };
    const mountSection = (flat?: boolean) =>
      mount(MultiLangSection as any, {
        props: { modelValue: record, input: makeSectionInput('seo', flat), options: { langList: ['en', 'uk'] } },
        global: { stubs: { EditFormInputs: true } }
      });

    const titles = (flat?: boolean) => {
      const data = (mountSection(flat).vm as any).currentData;

      return { en: data.en?.title, uk: data.uk?.title };
    };

    expect(titles()).toEqual({ en: undefined, uk: undefined });
    expect(titles(false)).toEqual({ en: undefined, uk: undefined });
    expect(titles(true)).toEqual({ en: 'x', uk: undefined });
  });
});
