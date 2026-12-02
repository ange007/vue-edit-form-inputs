/**
 * The List structure's bulk toolbar and validation messages go through
 * getEFITexts(locale) instead of hardcoded English literals.
 */
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import List from '../../../../src/components/structure/List/index.vue';

function makeListInput(opts: Record<string, any> = {}, key = 'items') {
  return {
    getKey: () => key,
    getLabel: () => 'My List',
    getOption: (name: string, fallback: any = undefined) => (name in opts ? opts[name] : fallback),
    getInputs: () => [],
    toObject: () => ({ key, inputs: [] }),
    isDisabled: () => false,
    hasErrors: () => true,
    getErrorMessage: () => null
  };
}

const stubs = {
  EditFormInputs: { template: '<div class="eft-stub" />' },
  ListHeader: { template: '<div class="list-header-stub"><slot name="controls" /></div>' },
  ListEmptyState: { template: '<div class="list-empty-stub"><slot name="action" /></div>' },
  ListItem: {
    template: '<div class="list-item-stub"><slot /></div>',
    props: ['bulkSelectEnabled', 'bulkSelected', 'compact', 'allowDuplicate', 'isMaxItems']
  }
};

const ENGLISH_LITERALS = [
  'selected',
  'Duplicate selected',
  'Delete selected',
  'Clear',
  'Please add at least',
  'Invalid list'
];

async function mountList(locale: string, items: any[], opts: Record<string, any> = {}) {
  const w = mount(List, {
    props: {
      input: makeListInput(opts),
      value: items,
      options: { locale }
    },
    global: { stubs }
  });
  (w.vm as any).toggleBulkSelect(0);
  await w.vm.$nextTick();

  return w;
}

describe('List — chrome texts follow options.locale', () => {
  it('uk mount shows none of the hardcoded English literals', async () => {
    const wrapper = await mountList('uk', [{ _key: 'a' }], {
      bulkActions: ['delete', 'duplicate'],
      minItems: 2
    });

    const text = wrapper.text();
    for (const literal of ENGLISH_LITERALS) {
      expect(text).not.toContain(literal);
    }
  });

  it('uk mount shows the Ukrainian bulk toolbar and minItems message', async () => {
    const wrapper = await mountList('uk', [{ _key: 'a' }], {
      bulkActions: ['delete', 'duplicate'],
      minItems: 2
    });

    const text = wrapper.text();
    expect(text).toContain('1 вибрано');
    expect(text).toContain('Дублювати вибрані');
    expect(text).toContain('Видалити вибрані');
    expect(text).toContain('Скасувати');
    expect(text).toContain('Додайте щонайменше 2 елем.');
  });

  it('en mount shows the English words', async () => {
    const wrapper = await mountList('en', [{ _key: 'a' }], {
      bulkActions: ['delete', 'duplicate'],
      minItems: 2
    });

    const text = wrapper.text();
    expect(text).toContain('1 selected');
    expect(text).toContain('Duplicate selected');
    expect(text).toContain('Delete selected');
    expect(text).toContain('Clear');
    expect(text).toContain('Please add at least 2 item(s)');
  });

  it('minItems message interpolates {n} with the real count', async () => {
    const wrapper = await mountList('uk', [{ _key: 'a' }, { _key: 'b' }, { _key: 'c' }], {
      bulkActions: ['delete'],
      minItems: 5
    });

    expect(wrapper.text()).toContain('Додайте щонайменше 5 елем.');
  });

  it('minItems message uses the English default when no locale is given', async () => {
    const wrapper = mount(List, {
      props: {
        input: makeListInput({ bulkActions: ['delete'], minItems: 2 }),
        value: [{ _key: 'a' }],
        options: {}
      },
      global: { stubs }
    });
    (wrapper.vm as any).toggleBulkSelect(0);
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Please add at least 2 item(s)');
  });

  it('unknown locale falls back to the English texts', async () => {
    const wrapper = await mountList('ja', [{ _key: 'a' }], {
      bulkActions: ['delete'],
      minItems: 2
    });

    expect(wrapper.text()).toContain('Please add at least 2 item(s)');
  });

  it('de and fr come from the same message system as the fields', async () => {
    const de = await mountList('de', [{ _key: 'a' }], { bulkActions: ['delete'], minItems: 2 });
    const fr = await mountList('fr-FR', [{ _key: 'a' }], { bulkActions: ['delete'], minItems: 2 });

    expect(de.text()).toContain('Bitte mindestens 2 Eintrag/Einträge hinzufügen');
    expect(fr.text()).toContain('Veuillez ajouter au moins 2 élément(s)');
  });

  it('uk mount shows the Ukrainian invalid-list message when there is no minItems error', async () => {
    const input = makeListInput({ bulkActions: [] });
    delete (input as any).getErrorMessage;
    const wrapper = mount(List, {
      props: {
        input,
        value: [{ _key: 'a' }, { _key: 'b' }],
        options: { locale: 'uk' }
      },
      global: { stubs }
    });
    (wrapper.vm as any).toggleBulkSelect(0);
    await wrapper.vm.$nextTick();

    expect(wrapper.text()).toContain('Некоректний список');
    expect(wrapper.text()).not.toContain('Invalid list');
  });
});
