/**
 * efi-36: a multi_lang value ({ en: 'a', uk: 'b' }) works on every text and textarea adapter.
 *
 * For each adapter (native, bootstrap3, vuetify3, tailwind) and for text and textarea with
 * multiLang and languages ['en', 'uk']: a seeded value shows the current language's string, typing
 * writes back only that key (the other language stays), and switching the language shows the
 * other string.
 */
import { describe, it, expect, vi } from 'vitest';
import { mount, flushPromises } from '@vue/test-utils';
import { defineComponent, h } from 'vue';

// Vuetify's own components cannot load under vitest here (its .css imports need the dependency inlined),
// so VTextField / VTextarea are replaced by the smallest controls with the same contract the
// adapters bind: `modelValue` in, `update:modelValue` out. The adapters under test are the real ones.
vi.mock('vuetify/components', () => {
  const control = (name: string, tag: 'input' | 'textarea') =>
    defineComponent({
      name,
      inheritAttrs: false,
      props: ['modelValue'],
      emits: ['update:modelValue', 'change', 'blur'],
      setup(props, { emit }) {
        return () =>
          h(tag, {
            value: props.modelValue,
            onInput: (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).value)
          });
      }
    });

  return { VTextField: control('VTextField', 'input'), VTextarea: control('VTextarea', 'textarea') };
});

import TextInput from '../../../../src/components/inputs/text/index.vue';
import TextareaInput from '../../../../src/components/inputs/textarea/index.vue';
import EditFormInputs from '../../../../src/components/EditFormInputs.vue';
import '../../../../src/entries/adapters/bootstrap-vue3';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';

const settle = async () => {
  await flushPromises();
  await new Promise(resolve => setTimeout(resolve, 150));
  await flushPromises();
};

const ADAPTERS = ['native', 'bootstrap3', 'vuetify3', 'tailwind'];
const KINDS = [
  { name: 'text', component: TextInput, tag: 'input' },
  { name: 'textarea', component: TextareaInput, tag: 'textarea' }
];

async function mountField(kind: (typeof KINDS)[number], adapter: string, props: Record<string, any> = {}) {
  const wrapper = mount(kind.component as any, {
    props: {
      adapter,
      modelValue: { en: 'a', uk: 'b' },
      multiLang: true,
      availableLanguages: ['en', 'uk'],
      currentLanguage: 'en',
      ...props
    },
    attachTo: document.body
  });
  await settle();
  await vi.waitFor(() => expect(wrapper.find(kind.tag).exists()).toBe(true));
  await settle();

  return wrapper;
}

const lastEmit = (wrapper: any) => {
  const events = wrapper.emitted('update:modelValue') || [];

  return events[events.length - 1]?.[0];
};

// Types into the control and waits for the emit. Vue drops an input event that fires in the same
// millisecond a listener was attached (its event-timestamp guard), which a fast jsdom run can hit, so
// the typing is repeated until the emit is seen: the expected value is the same on every attempt.
async function typeUntil(
  wrapper: any,
  selector: string,
  text: string,
  expected: unknown,
  read: (w: any) => unknown = lastEmit
) {
  await vi.waitFor(
    async () => {
      await wrapper.find(selector).setValue(text);

      expect(read(wrapper)).toEqual(expected);
    },
    { timeout: 3000, interval: 50 }
  );
}

for (const kind of KINDS) {
  for (const adapter of ADAPTERS) {
    describe(`multi_lang ${kind.name} on the ${adapter} adapter`, () => {
      it('shows the current language, writes back only that key, and follows the language', async () => {
        const wrapper = await mountField(kind, adapter);
        const control = () => wrapper.find(kind.tag).element as HTMLInputElement;

        await vi.waitFor(() => expect(control().value).toBe('a'));

        await typeUntil(wrapper, kind.tag, 'x', { en: 'x', uk: 'b' });

        await wrapper.setProps({ currentLanguage: 'uk', modelValue: { en: 'x', uk: 'b' } });
        await settle();

        await vi.waitFor(() => expect(control().value).toBe('b'));

        await typeUntil(wrapper, kind.tag, 'y', { en: 'x', uk: 'y' });

        wrapper.unmount();
      });

      it('shows an empty control for a language the value lacks, and keeps the others on typing', async () => {
        const wrapper = await mountField(kind, adapter, { modelValue: { en: 'a' }, currentLanguage: 'uk' });

        await vi.waitFor(() => expect((wrapper.find(kind.tag).element as HTMLInputElement).value).toBe(''));

        await typeUntil(wrapper, kind.tag, 'z', { en: 'a', uk: 'z' });

        wrapper.unmount();
      });
    });
  }
}

describe('multi_lang text and textarea inside the form', () => {
  for (const type of ['text', 'textarea']) {
    for (const adapter of ['native', 'bootstrap3', 'vuetify3', 'tailwind']) {
      it(`${type} on ${adapter}: the form model keeps the other language`, async () => {
        const wrapper = mount(EditFormInputs as any, {
          props: {
            modelValue: { t: { en: 'a', uk: 'b' } },
            schema: [{ type, key: 't', label: 'T', options: { multi_lang: true } }],
            uiAdapter: adapter,
            langList: ['en', 'uk']
          },
          attachTo: document.body
        });

        await settle();

        const tag = type === 'text' ? 'input' : 'textarea';

        expect((wrapper.find(tag).element as HTMLInputElement).value).toBe('a');

        await typeUntil(wrapper, tag, 'x', { en: 'x', uk: 'b' }, w => lastEmit(w)?.t);

        wrapper.unmount();
      });
    }
  }
});

describe('multi_lang textarea with the language selector in each position', () => {
  for (const position of ['top', 'bottom', 'append', 'prepend', 'none']) {
    for (const adapter of ADAPTERS) {
      it(`${position} on ${adapter}: one control, showing the current language`, async () => {
        const wrapper = await mountField(KINDS[1], adapter, { languageSelectorPosition: position });

        expect(wrapper.findAll('textarea')).toHaveLength(1);
        expect((wrapper.find('textarea').element as HTMLTextAreaElement).value).toBe('a');

        await typeUntil(wrapper, 'textarea', 'x', { en: 'x', uk: 'b' });

        wrapper.unmount();
      });
    }
  }
});
