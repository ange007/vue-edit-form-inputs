/**
 * The two multilingual modes of the library, and what each draws next to the label of a translatable field.
 *
 * Mode 1, a multilingual form (`is-multi-lang`, or a nested form that inherits it): the language is chosen ONLY by
 * the labelled form-level selector (or by the tabs of a MultiLangSection). A field gets no language choice of its
 * own: it shows the static `efi-lang-badge` with the code of the current language, and no switch.
 *
 * Mode 2, individual translatable fields in an ordinary form (no `is-multi-lang`, a field with
 * `options.multi_lang`): each field has its own language, drawn as a `role="group"` of one button per language
 * (`aria-pressed`; "has a value" only in the label), on every adapter. The field starts on the first
 * language of its `availableLanguages` / the form's `lang-list`. `options.languageSwitch: false` falls back to the
 * badge. The old per-control selector (`languageSelectorPosition`) never appears next to the switch.
 *
 * A field inside a MultiLangSection shows neither: the section's tabs choose the language, its caption says which,
 * and the data it holds is already per language.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const schema = [
  { type: 'text', key: 'title', label: 'Title', options: { multi_lang: true } },
  { type: 'textarea', key: 'body', label: 'Body', options: { multi_lang: true } },
  { type: 'text', key: 'sku', label: 'SKU' }
];
const model = { title: { en: 'Hello', uk: '' }, body: { en: 'Text', uk: 'Текст' } };

const mountOn = async (
  adapter = 'native',
  props: Record<string, any> = {},
  fields: any[] = schema,
  modelValue: any = model
) => {
  const wrapper: any = await mountForm(
    fields,
    { modelValue, langList: ['en', 'uk'], uiAdapter: adapter, ...props },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  await sleep(adapter === 'native' ? 60 : 300);

  return wrapper;
};

const fieldWrapper = (wrapper: any, index: number) =>
  wrapper.element.querySelectorAll('.form-input-wrapper')[index] as HTMLElement;
const group = (el: HTMLElement) => el.querySelector('[role="group"].efi-lang-switch') as HTMLElement | null;
const button = (el: HTMLElement, lang: string) =>
  el.querySelector(`.efi-lang-switch button[data-lang="${lang}"]`) as HTMLButtonElement;
const badge = (el: HTMLElement) => el.querySelector('.efi-lang-badge') as HTMLElement | null;
const control = (el: HTMLElement) => el.querySelector('input:not([type="hidden"]), textarea') as HTMLInputElement;
const click = async (el: HTMLElement) => {
  el.click();
  await sleep(60);
};

const selectLanguage = async (wrapper: any, lang: string) => {
  const selector = wrapper.element.querySelector('select.efi-language-selector') as HTMLSelectElement;

  selector.value = lang;
  selector.dispatchEvent(new Event('change', { bubbles: true }));
  await sleep(60);
};

describe('mode 2: translatable fields in an ordinary form - the per-field switch', () => {
  it('is a labelled group with one button per language, the first language pressed', async () => {
    const wrapper = await mountOn();
    const title = fieldWrapper(wrapper, 0);
    const sw = group(title)!;

    expect(sw).not.toBeNull();
    expect(sw.getAttribute('aria-label')).toBe('Language of Title');
    expect(Array.from(sw.querySelectorAll('button')).map(b => b.dataset.lang)).toEqual(['en', 'uk']);
    expect(button(title, 'en').getAttribute('aria-pressed')).toBe('true');
    expect(button(title, 'uk').getAttribute('aria-pressed')).toBe('false');
    expect(button(title, 'en').type).toBe('button');
    // it replaces the static badge and sits next to the label, not inside it
    expect(badge(title)).toBeNull();
    expect(sw.closest('label')).toBeNull();
    // the label and the switch share one header row (a field without a switch keeps its bare label)
    const label = title.querySelector('label.efi-label')!;

    expect(sw.parentElement!.classList.contains('efi-field-head')).toBe(true);
    expect(label.parentElement).toBe(sw.parentElement);
    expect(fieldWrapper(wrapper, 2).querySelector('.efi-field-head')).toBeNull();
    // a field without multi_lang has none
    expect(group(fieldWrapper(wrapper, 2))).toBeNull();
    expect(badge(fieldWrapper(wrapper, 2))).toBeNull();
  });

  it('starts on the first language of the form lang-list, whatever the form language is', async () => {
    const wrapper = await mountOn('native', { langList: ['uk', 'en'] });
    const title = fieldWrapper(wrapper, 0);

    expect(button(title, 'uk').getAttribute('aria-pressed')).toBe('true');
    expect(button(title, 'en').getAttribute('aria-pressed')).toBe('false');
    expect(control(title).value).toBe('');
  });

  it('starts on the first language of the field availableLanguages', async () => {
    const fields = [
      { type: 'text', key: 'title', label: 'Title', options: { multi_lang: true, availableLanguages: ['de', 'en'] } }
    ];
    const wrapper = await mountOn('native', {}, fields, { title: { en: 'Hello', de: 'Hallo' } });
    const title = fieldWrapper(wrapper, 0);

    expect(Array.from(group(title)!.querySelectorAll('button')).map(b => b.dataset.lang)).toEqual(['de', 'en']);
    expect(button(title, 'de').getAttribute('aria-pressed')).toBe('true');
    expect(control(title).value).toBe('Hallo');
  });

  it('is en, en/uk for a plain form with no lang-list', async () => {
    const wrapper = await mountOn('native', { langList: undefined });
    const title = fieldWrapper(wrapper, 0);

    expect(Array.from(group(title)!.querySelectorAll('button')).map(b => b.dataset.lang)).toEqual(['en', 'uk']);
    expect(button(title, 'en').getAttribute('aria-pressed')).toBe('true');
  });

  it('says whether a language has a value in the label only, with no glyph on the buttons', async () => {
    const wrapper = await mountOn();
    const title = fieldWrapper(wrapper, 0);

    expect(button(title, 'en').getAttribute('aria-label')).toBe('EN - filled');
    expect(button(title, 'en').getAttribute('title')).toBe('EN - filled');
    expect(button(title, 'en').textContent!.trim()).toBe('EN');
    expect(button(title, 'uk').getAttribute('aria-label')).toBe('UK - empty');
    expect(button(title, 'uk').textContent!.trim()).toBe('UK');
    expect(button(fieldWrapper(wrapper, 1), 'uk').getAttribute('aria-label')).toBe('UK - filled');
  });

  it('a click switches that field only, and typing then writes into that language', async () => {
    const wrapper = await mountOn();
    const title = fieldWrapper(wrapper, 0);

    await click(button(title, 'uk'));

    expect(button(title, 'uk').getAttribute('aria-pressed')).toBe('true');
    expect(button(title, 'en').getAttribute('aria-pressed')).toBe('false');
    expect(control(title).value).toBe('');
    expect(control(fieldWrapper(wrapper, 1)).value).toBe('Text');
    expect(button(fieldWrapper(wrapper, 1), 'en').getAttribute('aria-pressed')).toBe('true');

    control(title).value = 'Привіт';
    control(title).dispatchEvent(new Event('input', { bubbles: true }));
    await sleep(60);

    const events = wrapper.emitted('update:modelValue');

    expect(events[events.length - 1][0].title).toEqual({ en: 'Hello', uk: 'Привіт' });
  });

  it('options.languageSwitch: false falls back to the static badge with the language of the field', async () => {
    const wrapper = await mountOn('native', { options: { languageSwitch: false } });
    const title = fieldWrapper(wrapper, 0);

    expect(group(title)).toBeNull();
    expect(badge(title)).not.toBeNull();
    expect(badge(title)!.textContent!.trim()).toBe('en');
  });

  it('the text and textarea controls draw no language selector of their own next to the switch', async () => {
    const wrapper = await mountOn();

    for (const index of [0, 1]) {
      expect(fieldWrapper(wrapper, index).querySelectorAll('select')).toHaveLength(0);
    }

    expect(wrapper.element.querySelector('.efi-language-selector')).toBeNull();
  });

  it.each(['bootstrap3', 'tailwind', 'vuetify3'])('is on the %s adapter too', async adapter => {
    const wrapper = await mountOn(adapter);
    const title = fieldWrapper(wrapper, 0);

    expect(group(title)).not.toBeNull();
    expect(badge(title)).toBeNull();
    expect(button(title, 'en').getAttribute('aria-pressed')).toBe('true');
    await click(button(title, 'uk'));
    expect(button(title, 'uk').getAttribute('aria-pressed')).toBe('true');

    if (adapter === 'bootstrap3') {
      expect(group(title)!.classList.contains('btn-group')).toBe(true);
      expect(button(title, 'uk').classList.contains('btn')).toBe(true);
      expect(button(title, 'uk').classList.contains('active')).toBe(true);
    }
  });

  it('is on a field of a nested section of an ordinary form', async () => {
    const wrapper = await mountOn('native', {}, [{ type: 'section', key: 'box', label: 'Box', inputs: [schema[0]] }], {
      box: { title: model.title }
    });

    await sleep(100);
    expect(wrapper.element.querySelector('.efi-lang-switch')).not.toBeNull();
    expect(wrapper.element.querySelector('.efi-lang-badge')).toBeNull();
  });

  it('labels of the switch follow the UI locale', async () => {
    const wrapper = await mountOn('native', { locale: 'uk' });

    expect(group(fieldWrapper(wrapper, 0))!.getAttribute('aria-label')).toBe('Мова поля Title');
    expect(button(fieldWrapper(wrapper, 0), 'uk').getAttribute('aria-label')).toBe('UK - порожньо');
  });

  it('a form with no multi_lang field has no switch at all', async () => {
    const wrapper = await mountOn('native', {}, [{ type: 'text', key: 'sku', label: 'SKU' }]);

    expect(wrapper.element.querySelector('.efi-lang-switch')).toBeNull();
    expect(wrapper.element.querySelector('.efi-lang-badge')).toBeNull();
  });
});

describe('mode 1: a multilingual form (is-multi-lang) - the badge, the form selector drives every field', () => {
  it('shows the badge with the current language and NO switch, on every adapter', async () => {
    for (const adapter of ['native', 'bootstrap3', 'tailwind', 'vuetify3']) {
      const wrapper = await mountOn(adapter, { isMultiLang: true });

      for (const index of [0, 1]) {
        const el = fieldWrapper(wrapper, index);

        expect(group(el), `${adapter} switch`).toBeNull();
        expect(badge(el), `${adapter} badge`).not.toBeNull();
        expect(badge(el)!.textContent!.trim()).toBe('en');
        expect(el.querySelector('button[data-lang]')).toBeNull();
      }

      expect(badge(fieldWrapper(wrapper, 2))).toBeNull();
      wrapper.unmount();
    }
  }, 30000);

  it('the form selector drives all fields: values and badges follow it', async () => {
    const wrapper = await mountOn('native', { isMultiLang: true });

    expect(control(fieldWrapper(wrapper, 0)).value).toBe('Hello');
    expect(control(fieldWrapper(wrapper, 1)).value).toBe('Text');

    await selectLanguage(wrapper, 'uk');

    expect(control(fieldWrapper(wrapper, 0)).value).toBe('');
    expect(control(fieldWrapper(wrapper, 1)).value).toBe('Текст');
    expect(badge(fieldWrapper(wrapper, 0))!.textContent!.trim()).toBe('uk');
    expect(badge(fieldWrapper(wrapper, 1))!.textContent!.trim()).toBe('uk');

    control(fieldWrapper(wrapper, 0)).value = 'Привіт';
    control(fieldWrapper(wrapper, 0)).dispatchEvent(new Event('input', { bubbles: true }));
    await sleep(60);

    const events = wrapper.emitted('update:modelValue');

    expect(events[events.length - 1][0].title).toEqual({ en: 'Hello', uk: 'Привіт' });
    expect(wrapper.element.querySelector('.efi-lang-switch')).toBeNull();
  });

  it('a stale per-field override cannot stick: a field switched in mode 2 follows the form once the form is multilingual', async () => {
    const wrapper = await mountOn('native');
    const title = fieldWrapper(wrapper, 0);

    await click(button(title, 'uk'));
    expect(control(title).value).toBe('');

    await wrapper.setProps({ isMultiLang: true });
    await sleep(60);

    expect(group(fieldWrapper(wrapper, 0))).toBeNull();
    expect(control(fieldWrapper(wrapper, 0)).value).toBe('Hello');
    expect(badge(fieldWrapper(wrapper, 0))!.textContent!.trim()).toBe('en');

    // and it does not come back when the form goes ordinary again
    await wrapper.setProps({ isMultiLang: false });
    await sleep(60);
    expect(button(fieldWrapper(wrapper, 0), 'en').getAttribute('aria-pressed')).toBe('true');
    expect(control(fieldWrapper(wrapper, 0)).value).toBe('Hello');
  });

  it('options.isMultiLang is the same mode', async () => {
    const wrapper = await mountOn('native', { options: { isMultiLang: true } });

    expect(group(fieldWrapper(wrapper, 0))).toBeNull();
    expect(badge(fieldWrapper(wrapper, 0))).not.toBeNull();
  });

  it.each([
    ['is-multi-lang', { isMultiLang: true }],
    ['options.isMultiLang', { options: { isMultiLang: true } }]
  ])('a field of a nested section inherits the mode (%s): badge, no switch, one selector', async (_name, props) => {
    const wrapper = await mountOn(
      'native',
      props,
      [{ type: 'section', key: 'box', label: 'Box', inputs: [schema[0]] }],
      { box: { title: model.title } }
    );

    await sleep(100);
    expect(wrapper.element.querySelector('.efi-lang-switch')).toBeNull();
    expect(wrapper.element.querySelector('.efi-lang-badge')).not.toBeNull();
    expect(wrapper.element.querySelectorAll('select.efi-language-selector')).toHaveLength(1);
  });
});

describe('a field inside a MultiLangSection shows neither switch nor badge', () => {
  const section = [
    {
      type: 'multilang-section',
      key: 'seo',
      label: 'SEO',
      inputs: [{ type: 'text', key: 'meta_title', label: 'Meta title', options: { multi_lang: true } }]
    }
  ];
  const sectionModel = { seo: { en: { meta_title: 'Hello' }, uk: { meta_title: 'Привіт' } } };

  it.each([
    ['an ordinary form', {}],
    ['a multilingual form', { isMultiLang: true }]
  ])('in %s: the tabs choose the language, the field has no mark', async (_name, props) => {
    const wrapper = await mountOn('native', props, section, sectionModel);

    await sleep(100);
    expect(wrapper.element.querySelector('.efi-lang-caption')).not.toBeNull();
    expect(wrapper.element.querySelector('.multilang-content .efi-lang-switch')).toBeNull();
    expect(wrapper.element.querySelector('.multilang-content .efi-lang-badge')).toBeNull();
    expect(control(wrapper.element.querySelector('.multilang-content') as HTMLElement).value).toBe('Hello');

    const tab = wrapper.element.querySelector('[role="tab"][data-lang="uk"]') as HTMLElement;

    tab.click();
    await sleep(120);
    expect(control(wrapper.element.querySelector('.multilang-content') as HTMLElement).value).toBe('Привіт');

    const events = wrapper.emitted('update:modelValue');

    expect(events === undefined || events.every((e: any) => typeof e[0].seo.en.meta_title === 'string')).toBe(true);
  });
});

describe('form-level language selector', () => {
  it('has a visible label connected to the select', async () => {
    const wrapper = await mountOn('native', { isMultiLang: true });
    const selector = wrapper.element.querySelector('select.efi-language-selector') as HTMLSelectElement;
    const label = wrapper.element.querySelector(`label[for="${selector.id}"]`) as HTMLElement;

    expect(selector.id).toBeTruthy();
    expect(label).not.toBeNull();
    expect(label.textContent!.trim()).toBe('Content language');
  });

  it('is labelled in the UI locale', async () => {
    const wrapper = await mountOn('native', { isMultiLang: true, locale: 'uk' });
    const selector = wrapper.element.querySelector('select.efi-language-selector') as HTMLSelectElement;

    expect(wrapper.element.querySelector(`label[for="${selector.id}"]`)!.textContent!.trim()).toBe('Мова вмісту');
  });

  it('is not drawn in an ordinary form', async () => {
    const wrapper = await mountOn('native');

    expect(wrapper.element.querySelector('select.efi-language-selector')).toBeNull();
  });
});
