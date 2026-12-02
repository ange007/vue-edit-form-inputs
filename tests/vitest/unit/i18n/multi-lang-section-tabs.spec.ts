/**
 * The language tabs of a MultiLangSection, on every adapter.
 *
 * The tabs are a real tablist (`role="tablist"` / `role="tab"` / `aria-selected`) and the current language carries
 * the adapter's active class (native and tailwind `is-active`, bootstrap `active`, vuetify `v-tab--selected`).
 * A tab carries no glyph (its active state is the tab's own highlight); whether its language has a value is in its aria-label.
 * The panel is labelled by the current tab, and says which language its fields edit ("Editing: Українська").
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
  {
    type: 'multilang-section',
    key: 'seo',
    label: 'SEO',
    inputs: [{ type: 'text', key: 'meta_title', label: 'Meta title' }]
  }
];
const model = { seo: { en: { meta_title: 'Hello' }, uk: {} } };
const ACTIVE: Record<string, string> = {
  native: 'is-active',
  bootstrap3: 'active',
  tailwind: 'is-active',
  vuetify3: 'v-tab--selected'
};

const mountOn = async (adapter: string, props: Record<string, any> = {}) => {
  const wrapper: any = await mountForm(
    schema,
    { modelValue: model, langList: ['en', 'uk'], uiAdapter: adapter, ...props },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  for (let i = 0; i < 8; i++) {
    await sleep(60);
  }

  return wrapper;
};

const root = (wrapper: any) => wrapper.element as HTMLElement;
const tabs = (wrapper: any) => Array.from(root(wrapper).querySelectorAll<HTMLElement>('[role="tab"]'));
const tabOf = (wrapper: any, lang: string) => tabs(wrapper).find(tab => tab.dataset.lang === lang)!;

describe.each(Object.keys(ACTIVE))('MultiLangSection tabs (%s)', adapter => {
  it('is a tablist of tabs, exactly the current language selected and active', async () => {
    const wrapper = await mountOn(adapter);
    const list = root(wrapper).querySelector('[role="tablist"]');

    expect(list).not.toBeNull();
    expect(list!.getAttribute('aria-label')).toBe('Language of SEO');
    expect(tabs(wrapper).map(tab => tab.dataset.lang)).toEqual(['en', 'uk']);
    expect(tabs(wrapper).map(tab => tab.getAttribute('aria-selected'))).toEqual(['true', 'false']);
    expect(tabOf(wrapper, 'en').classList.contains(ACTIVE[adapter])).toBe(true);
    expect(tabOf(wrapper, 'uk').classList.contains(ACTIVE[adapter])).toBe(false);

    tabOf(wrapper, 'uk').click();
    await sleep(120);

    expect(tabs(wrapper).map(tab => tab.getAttribute('aria-selected'))).toEqual(['false', 'true']);
    expect(tabOf(wrapper, 'uk').classList.contains(ACTIVE[adapter])).toBe(true);
    expect(tabOf(wrapper, 'en').classList.contains(ACTIVE[adapter])).toBe(false);
  }, 20000);

  it('draws no glyph on the tabs; whether a language has a value is in its label', async () => {
    const wrapper = await mountOn(adapter);

    expect(tabOf(wrapper, 'en').querySelector('.efi-lang-check, .efi-lang-dot')).toBeNull();
    expect(tabOf(wrapper, 'en').textContent).not.toMatch(/[✓●○]/);
    expect(tabOf(wrapper, 'en').getAttribute('aria-label')).toBe('English - filled');
    expect(tabOf(wrapper, 'uk').getAttribute('aria-label')).toBe('Українська - empty');
  }, 20000);

  it('labels the panel by its tab and says which language the fields edit', async () => {
    const wrapper = await mountOn(adapter);
    const panel = root(wrapper).querySelector('[role="tabpanel"]') as HTMLElement;

    expect(panel).not.toBeNull();
    expect(panel.getAttribute('aria-labelledby')).toBe(tabOf(wrapper, 'en').id);
    expect(tabOf(wrapper, 'en').id).toBeTruthy();
    expect(tabOf(wrapper, 'en').getAttribute('aria-controls')).toBe(panel.id);
    expect(panel.querySelector('.efi-lang-caption')!.textContent!.trim()).toBe('Editing: English');

    tabOf(wrapper, 'uk').click();
    await sleep(120);

    expect(panel.getAttribute('aria-labelledby')).toBe(tabOf(wrapper, 'uk').id);
    expect(panel.querySelector('.efi-lang-caption')!.textContent!.trim()).toBe('Editing: Українська');
  }, 20000);
});

describe('MultiLangSection in another UI locale', () => {
  it('the caption and the indicator labels follow it', async () => {
    const wrapper = await mountOn('native', { locale: 'uk' });

    expect(root(wrapper).querySelector('.efi-lang-caption')!.textContent!.trim()).toBe('Редагуєте: English');
    expect(tabOf(wrapper, 'uk').getAttribute('aria-label')).toBe('Українська - порожньо');
  });
});
