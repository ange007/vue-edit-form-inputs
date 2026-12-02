/**
 * `options.multi_lang` is for text content and per-language links or contacts only: MULTI_LANG_TYPES (text,
 * textarea, rich-text, editor, url, email, tel, search, tags). Every other type is unsupported: the flag is
 * ignored at runtime (a plain single value, no switch, no badge, nothing split per language) and `validateSchema`
 * reports it (`unsupported-multi-lang`).
 *
 * The allowed types are mounted in an ordinary form (the per-field language switch): the model is seeded
 * `{ en: A, uk: B }`, the control shows A, an edit gives `{ en: edited, uk: B }`, the switch shows B. text, url
 * and tags are also checked on bootstrap3, tailwind and vuetify3. The negative block mounts color, number,
 * select and date with the flag, in an ordinary form and in a multilingual one.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { makeVuetify, warmVuetify } from '../../helpers/vuetify';
import { mountForm } from '../../helpers/mountForm';
import { INPUT_TYPES } from '../../../../src/components/inputs';
import { MULTI_LANG_TYPES, STRUCTURE_FIELD_TYPES } from '../../../../src/schema/contract';
import { validateSchema } from '../../../../src/schema/validateSchema';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';
import '../../../../src/entries/adapters/vuetify3';
import '../../../../src/entries/adapters/tailwind';
import '../../../../src/entries/adapters/bootstrap-vue3';

beforeAll(warmVuetify, 120000);

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const ALLOWED = ['text', 'textarea', 'rich-text', 'editor', 'url', 'email', 'tel', 'search', 'tags'];
const items = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma' }
];

type Root = HTMLElement;
interface Driver {
  seed: [any, any];
  /** What the control shows now, in the shape of the value. */
  read: (root: Root) => any;
  /** Edit the control as a user would; returns the value the model should hold for this language afterwards. */
  edit: (root: Root) => Promise<any>;
}

const input = (root: Root, selector = 'input:not([type="hidden"])') => root.querySelector(selector) as HTMLInputElement;
const fire = async (el: Element, event: string) => {
  el.dispatchEvent(new Event(event, { bubbles: true }));
  await sleep(30);
};
const type = async (el: HTMLInputElement | HTMLTextAreaElement, text: string) => {
  el.value = text;
  await fire(el, 'input');
  await fire(el, 'change');
};
const textLike = (seed: [string, string], edited: string, selector = 'input:not([type="hidden"])'): Driver => ({
  seed,
  read: root => input(root, selector).value,
  edit: async root => {
    await type(input(root, selector), edited);

    return edited;
  }
});
const tagList = (root: Root) =>
  input(root)
    .value.split(',')
    .map(tag => tag.trim())
    .filter(Boolean);

const DRIVERS: Record<string, Driver> = {
  text: textLike(['Hello', 'Привіт'], 'Edited'),
  email: textLike(['a@x.io', 'b@x.io'], 'e@x.io'),
  search: textLike(['alpha', 'beta'], 'gamma'),
  tel: textLike(['+100', '+200'], '+300'),
  url: textLike(['https://a.io', 'https://b.io'], 'https://e.io'),
  textarea: textLike(['Long A', 'Long B'], 'Long E', 'textarea'),
  'rich-text': textLike(['<p>A</p>', '<p>B</p>'], '<p>E</p>', 'textarea'),
  editor: textLike(['<p>A</p>', '<p>B</p>'], '<p>E</p>', 'textarea'),
  tags: {
    seed: [['x', 'y'], ['z']],
    read: tagList,
    edit: async root => {
      await type(input(root), 'p, q');

      return ['p', 'q'];
    }
  }
};

const fieldOf = (kind: string, extra: Record<string, any> = {}) => ({
  type: kind,
  key: 'f',
  label: 'Field',
  options: { multi_lang: true },
  ...extra
});

const lastModel = (wrapper: any) => {
  const events = wrapper.emitted('update:modelValue') || [];

  return events.length ? events[events.length - 1][0] : undefined;
};

async function mountField(
  kind: string,
  adapter: string,
  modelValue: any,
  props: Record<string, any> = {},
  extra: Record<string, any> = {}
) {
  const wrapper: any = await mountForm(
    [fieldOf(kind, extra)],
    {
      modelValue,
      langList: ['en', 'uk'],
      uiAdapter: adapter,
      ...props
    },
    undefined,
    adapter === 'vuetify3' ? { plugins: [makeVuetify()] } : undefined
  );

  await sleep(adapter === 'native' ? 60 : 400);

  return wrapper;
}

const switchTo = async (wrapper: any, lang: string) => {
  const button = wrapper.element.querySelector(`.efi-lang-switch button[data-lang="${lang}"]`) as HTMLElement;

  expect(button, `a language switch button for ${lang}`).not.toBeNull();
  button.click();
  await sleep(60);
};

describe('the allow-list', () => {
  const others = [
    ...Object.keys(INPUT_TYPES).filter(kind => !ALLOWED.includes(kind)),
    ...STRUCTURE_FIELD_TYPES.filter(kind => kind !== 'multilang-section')
  ];

  it('MULTI_LANG_TYPES is exactly the nine text / link / contact types', () => {
    expect([...MULTI_LANG_TYPES].sort()).toEqual([...ALLOWED].sort());
  });

  it.each(ALLOWED)('validateSchema accepts multi_lang on %s', kind => {
    expect(validateSchema([fieldOf(kind)]).errors.filter(e => e.code === 'unsupported-multi-lang')).toEqual([]);
  });

  it('an alias of an allowed type is allowed (rich_text)', () => {
    expect(validateSchema([fieldOf('rich_text')]).errors.filter(e => e.code === 'unsupported-multi-lang')).toEqual([]);
  });

  it('the types of the owner decision are all outside the list', () => {
    const decided = [
      'color',
      'gradient',
      'color-palette',
      'number',
      'spin-number',
      'range',
      'select',
      'combobox',
      'checkbox',
      'switch',
      'radio',
      'checkbox-group',
      'button-toggle-group',
      'date',
      'time',
      'date-time',
      'date-range',
      'code',
      'file',
      'image',
      'map',
      'hidden',
      'button',
      'password'
    ];

    for (const kind of decided) {
      expect(others, kind).toContain(kind);
    }
  });

  it.each(others)('validateSchema reports multi_lang on the unsupported type %s', kind => {
    const issue = validateSchema([fieldOf(kind)]).errors.find(e => e.code === 'unsupported-multi-lang');

    expect(issue, kind).toBeTruthy();
    expect(issue!.path).toBe('[0].options.multi_lang');
    expect(issue!.message).toContain('only text content and links/contacts are translated');
  });

  it('reports the top-level multiLang flag as well', () => {
    const result = validateSchema([{ type: 'color', key: 'c', multiLang: true }]);

    expect(result.errors.map(e => `${e.code}@${e.path}`)).toEqual(['unsupported-multi-lang@[0].multiLang']);
  });

  it('required:all looks for languages only in an allowed type', async () => {
    const engine = new ValidationEngine();
    const rule = [{ name: 'required', params: ['all'] as any[] }];
    const gradient = { type: 'linear', angle: 45, stops: [{ color: '#ff0000', position: 0 }] };
    const unsupported: any = {
      type: 'gradient',
      key: 'g',
      options: { multi_lang: true, availableLanguages: ['en', 'uk'] }
    };
    const text: any = { type: 'text', key: 't', options: { multi_lang: true, availableLanguages: ['en', 'uk'] } };

    expect((await engine.validateValue({ en: 'a', uk: '' }, rule, undefined, text)).valid).toBe(false);
    expect((await engine.validateValue({ en: gradient, uk: '' }, rule, undefined, unsupported)).valid).toBe(true);
    expect((await engine.validateValue(gradient, rule, undefined, unsupported)).valid).toBe(true);
  });
});

describe('multi_lang on every allowed type (native, an ordinary form)', () => {
  it.each(ALLOWED)(
    '%s: shows en, edits en only, and the switch shows uk',
    async kind => {
      const driver = DRIVERS[kind];
      const wrapper = await mountField(kind, 'native', { f: { en: driver.seed[0], uk: driver.seed[1] } });
      const root = wrapper.element.querySelector('.form-input-wrapper') as Root;

      expect(driver.read(root)).toEqual(driver.seed[0]);

      const edited = await driver.edit(root);

      expect(lastModel(wrapper)?.f).toEqual({ en: edited, uk: driver.seed[1] });

      await wrapper.setProps({ modelValue: lastModel(wrapper) });
      await switchTo(wrapper, 'uk');

      expect(driver.read(wrapper.element.querySelector('.form-input-wrapper') as Root)).toEqual(driver.seed[1]);
    },
    20000
  );
});

// The tag UI of the adapters is chips, not one text input: the tags are read from what the field shows.
const CHIP_WORDS = ['alpha', 'beta', 'gamma'];
const CHIPS: Driver = {
  seed: [['alpha', 'beta'], ['gamma']],
  read: root => CHIP_WORDS.filter(word => String(root.textContent).includes(word)),
  edit: async () => []
};

describe.each(['bootstrap3', 'tailwind', 'vuetify3'])('multi_lang text, url and tags (%s)', adapter => {
  it.each(['text', 'url', 'tags'])(
    '%s: the control shows en, and the switch shows uk',
    async kind => {
      const driver = kind === 'tags' ? CHIPS : DRIVERS[kind];
      const wrapper = await mountField(kind, adapter, { f: { en: driver.seed[0], uk: driver.seed[1] } });
      const root = () => wrapper.element.querySelector('.form-input-wrapper') as Root;

      await sleep(100);
      expect(driver.read(root())).toEqual(driver.seed[0]);

      await switchTo(wrapper, 'uk');
      await sleep(200);
      expect(driver.read(root())).toEqual(driver.seed[1]);
    },
    30000
  );
});

describe('the flag on an unsupported type is ignored', () => {
  interface Case {
    kind: string;
    seed: any;
    read: (root: Root) => any;
    edit: (root: Root) => Promise<any>;
    extra?: Record<string, any>;
  }
  const CASES: Case[] = [
    {
      kind: 'color',
      seed: '#ff0000',
      read: root => input(root).value,
      edit: async root => {
        await type(input(root), '#0000ff');
        return '#0000ff';
      }
    },
    {
      kind: 'number',
      seed: 5,
      read: root => Number(input(root).value),
      edit: async root => {
        await type(input(root), '9');
        return 9;
      }
    },
    {
      kind: 'select',
      seed: 'a',
      extra: { items },
      read: root => input(root, 'select').value,
      edit: async root => {
        const el = input(root, 'select') as unknown as HTMLSelectElement;

        el.value = 'c';
        await fire(el, 'change');

        return 'c';
      }
    },
    {
      kind: 'date',
      seed: '2024-01-02',
      read: root => input(root).value,
      edit: async root => {
        await type(input(root), '2024-05-06');
        return '2024-05-06';
      }
    }
  ];

  describe.each([
    ['an ordinary form', {}],
    ['a multilingual form', { isMultiLang: true }]
  ])('in %s', (_name, props) => {
    it.each(CASES.map(c => [c.kind, c] as const))(
      '%s: a plain single value, no switch, no badge',
      async (_kind, c) => {
        const wrapper = await mountField(c.kind, 'native', { f: c.seed }, props as Record<string, any>, c.extra);
        const root = wrapper.element.querySelector('.form-input-wrapper') as Root;

        expect(c.read(root)).toEqual(c.seed);
        expect(root.querySelector('.efi-lang-switch')).toBeNull();
        expect(root.querySelector('.efi-lang-badge')).toBeNull();

        const edited = await c.edit(root);

        expect(lastModel(wrapper)?.f).toEqual(edited);
      },
      20000
    );
  });
});
