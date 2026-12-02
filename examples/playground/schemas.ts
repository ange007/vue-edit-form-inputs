/**
 * The schemas of the demo pages, kept free of Vue components so that a spec can import them and run
 * `validateSchema` on each (tests/vitest/unit/demo/playground-schemas.spec.ts): no invalid demo
 * schema can ship.
 */
import { INPUT_TYPES } from '../../src/components/inputs';

export type DemoSchema = Record<string, any>[];

/** A choice: every choice field and adapter reads `label` (or `text`). */
const choice = (value: string, label: string) => ({ value, label });

const CHOICES = [choice('a', 'Alpha'), choice('b', 'Beta'), choice('c', 'Gamma')];

/**
 * What a type needs to be useful on the page (choices, limits). A type with no entry here still gets a
 * field (`{ type, key, label }`), so a type added to the registry shows up on the kitchen sink by itself.
 */
const TYPE_SAMPLES: Record<string, Record<string, any>> = {
  text: { placeholder: 'Plain text' },
  password: { placeholder: 'Hidden characters' },
  email: { placeholder: 'name@example.com', rules: 'email' },
  search: { placeholder: 'Search...' },
  tel: { placeholder: '+380 44 000 0000' },
  url: { placeholder: 'https://example.com', rules: 'url' },
  number: { min: 0, max: 100, step: 5, value: 10 },
  select: { items: CHOICES, value: 'b' },
  checkbox: { value: true },
  radio: { items: CHOICES, value: 'a' },
  textarea: { rows: 3, placeholder: 'Several lines' },
  range: { min: 0, max: 10, step: 1, value: 4 },
  tags: { value: ['vue', 'forms'] },
  color: { value: '#7c3aed' },
  'checkbox-group': { items: CHOICES, value: ['a', 'c'] },
  'button-toggle-group': { items: CHOICES, value: 'b' },
  combobox: { items: CHOICES },
  'spin-number': { min: 0, max: 20, value: 3 },
  switch: { value: true },
  image: { options: { mode: 'both' } },
  file: { options: { mode: 'upload' } },
  button: { text: 'A button field' },
  hidden: { value: 'hidden-value' },
  code: { language: 'json', value: '{ "answer": 42 }' },
  'rich-text': { value: 'Some <b>rich</b> text' }
};

const DESCRIPTIONS: Record<string, string> = {
  hidden: 'Renders nothing: it only carries a value in the model.',
  file: 'mode "upload": the chosen file goes to the (fake) upload function and the model holds its URL.',
  image: 'mode "both": paste a URL or upload (a fake upload, no network).',
  'rich-text': 'Drawn by the demo editor engine (editorEngine.ts); see README, "Plugging an editor".',
  editor: 'Drawn by the demo editor engine (editorEngine.ts).',
  code: 'Drawn by the demo editor engine (editorEngine.ts) as plain monospace text.',
  map: 'Without a map engine registered this is a latitude/longitude pair.'
};

/** One field per type of the registry (`INPUT_TYPES`), in registry order. */
export function buildKitchenSinkSchema(types: readonly string[] = Object.keys(INPUT_TYPES)): DemoSchema {
  return types.map(type => ({
    type,
    key: type.replace(/-/g, '_'),
    label: type,
    description: DESCRIPTIONS[type] || `A "${type}" field.`,
    ...(TYPE_SAMPLES[type] || {})
  }));
}

export const kitchenSinkSchema: DemoSchema = buildKitchenSinkSchema();

/** Validation page: live validation, `between`, `required_if`, a per-form rule, `same`. */
export const validationSchema: DemoSchema = [
  {
    type: 'text',
    key: 'name',
    label: 'Name',
    rules: 'required|min:3',
    description: 'Required, at least 3 characters. The error appears after you leave the field.'
  },
  { type: 'email', key: 'email', label: 'Email', rules: 'required|email' },
  {
    type: 'number',
    key: 'guests',
    label: 'Guests (1 to 10)',
    rules: 'required|between:1,10',
    description: 'rules: "required|between:1,10"'
  },
  {
    type: 'text',
    key: 'phone',
    label: 'Phone',
    rules: 'required|phone',
    description: 'Uses the custom rule "phone" that only this form knows (the `rules` prop).'
  },
  { type: 'checkbox', key: 'needs_photo', label: 'I need a photo' },
  {
    type: 'text',
    key: 'photo_note',
    label: 'Photo note',
    rules: ['required_if:needs_photo,true'],
    description: 'rules: "required_if:needs_photo,true" - tick the box above.'
  },
  { type: 'password', key: 'password', label: 'Password', rules: 'required|min:8' },
  {
    type: 'password',
    key: 'password_confirmation',
    label: 'Repeat password',
    rules: 'required|same:password',
    description: 'Editing the password revalidates this field too.'
  }
];

/** The per-form rules of the validation page (the `rules` prop). */
export const validationRules: Record<string, (value: any, params: string[], ctx: any) => true | string> = {
  phone: value => /^\+?\d{7,15}$/.test(String(value ?? '')) || 'Invalid phone: 7 to 15 digits, an optional leading +'
};

/** What the "422" buttons hand to `setErrors`: three wire formats and one that is not a validation error. */
export const serverResponses = {
  laravel: {
    message: 'The given data was invalid.',
    errors: {
      email: ['The email has already been taken.'],
      name: ['The name is reserved.'],
      'billing.vat': ['VAT number is not recognised.']
    }
  },
  jsonApi: {
    errors: [
      { status: '422', source: { pointer: '/data/attributes/email' }, detail: 'JSON:API says: this email is blocked.' },
      { status: '422', source: { pointer: '/data/attributes/guests' }, detail: 'JSON:API says: the hall is full.' }
    ]
  },
  problemDetails: {
    type: 'https://example.com/problems/validation',
    title: 'Your request is not valid',
    status: 422,
    'invalid-params': [{ name: 'phone', reason: 'RFC 7807 says: this number cannot be called.' }]
  }
};

/** Structures page: list, tabs, section, columns, nested data and conditions. */
export const structuresSchema: DemoSchema = [
  {
    type: 'list',
    key: 'contacts',
    label: 'Contacts (List: add, remove, reorder; at least 1 row)',
    minItems: 1,
    maxItems: 4,
    addButtonText: 'Add contact',
    inputs: [
      { type: 'text', key: 'person', label: 'Person', rules: 'required' },
      { type: 'tel', key: 'phone', label: 'Phone' }
    ]
  },
  {
    type: 'tabs',
    key: 'prefs',
    flatten: false,
    inputs: [
      {
        type: 'tab',
        key: 'general',
        label: 'General',
        inputs: [
          { type: 'text', key: 'display_name', label: 'Display name' },
          {
            type: 'select',
            key: 'language',
            label: 'Language',
            items: [choice('en', 'English'), choice('uk', 'Ukrainian')]
          }
        ]
      },
      {
        type: 'tab',
        key: 'notifications',
        label: 'Notifications',
        inputs: [
          { type: 'switch', key: 'email_opt_in', label: 'Email notifications' },
          { type: 'switch', key: 'push_opt_in', label: 'Push notifications' }
        ]
      }
    ]
  },
  {
    type: 'section',
    key: 'address',
    label: 'Address (Section with its own key: nested data)',
    collapsible: true,
    inputs: [
      { type: 'text', key: 'street', label: 'Street' },
      {
        type: 'columns',
        items: [
          { type: 'column', size: 6, inputs: [{ type: 'text', key: 'city', label: 'City' }] },
          { type: 'column', size: 3, inputs: [{ type: 'text', key: 'zip', label: 'ZIP' }] },
          {
            type: 'column',
            size: 3,
            inputs: [
              {
                type: 'select',
                key: 'country',
                label: 'Country',
                items: [choice('DE', 'Germany'), choice('UA', 'Ukraine'), choice('US', 'USA')]
              }
            ]
          }
        ]
      },
      {
        type: 'text',
        key: 'vat',
        label: 'VAT id',
        disabled: "country !== 'DE'",
        description: 'disabled: "country !== \'DE\'" - pick Germany.'
      }
    ]
  },
  {
    type: 'section',
    key: 'account',
    label: 'Conditions on visible / disabled / required',
    inputs: [
      {
        type: 'radio',
        key: 'kind',
        label: 'Account type',
        items: [choice('person', 'Person'), choice('company', 'Company')],
        value: 'person'
      },
      {
        type: 'text',
        key: 'company',
        label: 'Company name',
        visible: "kind === 'company'",
        rules: 'required',
        description: 'visible: "kind === \'company\'"'
      },
      {
        type: 'select',
        key: 'status',
        label: 'Status',
        items: [choice('open', 'Open'), choice('rejected', 'Rejected')],
        value: 'open'
      },
      {
        type: 'text',
        key: 'reason',
        label: 'Reason',
        required: { status: 'rejected' },
        description: 'required: { status: "rejected" } - a star, aria-required and the rule.'
      },
      { type: 'checkbox', key: 'locked', label: 'Lock the note' },
      {
        type: 'text',
        key: 'note',
        label: 'Note',
        readonly: 'locked === true',
        value: 'Tick "Lock the note" to make this read-only.'
      }
    ]
  }
];

export const formStateSchema: DemoSchema = [
  { type: 'text', key: 'name', label: 'Name', rules: 'required|min:2' },
  { type: 'email', key: 'email', label: 'Email', rules: 'required|email' },
  { type: 'select', key: 'plan', label: 'Plan', items: [choice('free', 'Free'), choice('pro', 'Pro')], value: 'free' },
  { type: 'checkbox', key: 'newsletter', label: 'Subscribe to the newsletter' }
];

/** The record `reset(snapshot)` loads on the form state page. */
export const formStateSnapshot = { name: 'Ada Lovelace', email: 'ada@example.com', plan: 'pro', newsletter: true };

/** The structural spec of the remote data page: an object so that the fake backend can be handed in. */
export interface RemoteApi {
  searchPeople: (query: string, ctx: { signal: AbortSignal }) => Promise<any>;
  listCountries: (query: string, ctx: { signal: AbortSignal }) => Promise<any>;
  upload: (
    file: File,
    ctx: { field: string; onProgress: (percent: number) => void; signal: AbortSignal }
  ) => Promise<any>;
}

export function buildRemoteSchema(api: RemoteApi): DemoSchema {
  return [
    {
      type: 'select',
      key: 'owner',
      label: 'Owner (searchable, the server filters)',
      searchable: true,
      description:
        'optionsSource.fetch: the typed text is sent to a fake async function (about 500 ms); a newer query aborts the older one.',
      options: {
        optionsSource: {
          fetch: api.searchPeople,
          extract: (r: any) => r.result.rows,
          value: 'id',
          text: 'full_name',
          debounce: 250
        }
      }
    },
    {
      type: 'select',
      key: 'country',
      label: 'Country (loaded once)',
      description: 'optionsSource.fetch without searching: one call when the field renders.',
      options: {
        optionsSource: { fetch: api.listCountries, extract: (r: any) => r.data.items, value: 'code', text: 'name' }
      }
    },
    {
      type: 'image',
      key: 'avatar',
      label: 'Avatar (image, upload)',
      description:
        'upload(file, { field, onProgress, signal }): a fake uploader reports progress; Cancel aborts the signal.',
      options: { mode: 'upload', upload: api.upload }
    },
    {
      type: 'file',
      key: 'attachment',
      label: 'Attachment (file, upload)',
      options: { mode: 'upload', upload: api.upload }
    }
  ];
}

/** Theming page: a small form with the controls the tokens touch. */
export const themingSchema: DemoSchema = [
  {
    type: 'text',
    key: 'name',
    label: 'Name',
    rules: 'required',
    description: 'Leave it and come back: the error uses the danger colour.'
  },
  { type: 'select', key: 'role', label: 'Role', items: CHOICES, value: 'a' },
  { type: 'textarea', key: 'bio', label: 'Bio', rows: 2 },
  { type: 'radio', key: 'size', label: 'Size', items: [choice('s', 'Small'), choice('m', 'Medium')], value: 's' },
  { type: 'checkbox', key: 'terms', label: 'I agree' },
  { type: 'switch', key: 'notify', label: 'Notify me', value: true },
  { type: 'tags', key: 'skills', label: 'Skills', value: ['vue'] }
];

/** Adapter page: the same form drawn by `native` and by bootstrap-vue-next. */
export const adapterSchema: DemoSchema = [
  { type: 'text', key: 'name', label: 'Name', rules: 'required' },
  { type: 'email', key: 'email', label: 'Email', rules: 'required|email' },
  { type: 'number', key: 'age', label: 'Age', min: 0, max: 120 },
  { type: 'select', key: 'role', label: 'Role', items: CHOICES, value: 'a' },
  { type: 'radio', key: 'size', label: 'Size', items: [choice('s', 'Small'), choice('m', 'Medium')], value: 's' },
  { type: 'checkbox', key: 'terms', label: 'I agree' },
  { type: 'switch', key: 'notify', label: 'Notify me', value: true },
  { type: 'textarea', key: 'bio', label: 'Bio', rows: 2 },
  {
    type: 'tabs',
    key: 'extra',
    flatten: false,
    inputs: [
      { type: 'tab', key: 'one', label: 'One', inputs: [{ type: 'text', key: 'a', label: 'Field A' }] },
      { type: 'tab', key: 'two', label: 'Two', inputs: [{ type: 'text', key: 'b', label: 'Field B' }] }
    ]
  },
  { type: 'list', key: 'rows', label: 'Rows', inputs: [{ type: 'text', key: 'cell', label: 'Cell' }] }
];

export const MULTILANG_LIST = ['en', 'uk', 'de'];

const L = (en: string, uk: string, de: string) => ({ en, uk, de });

/** The option that makes a field translatable: one value per language. */
const translated = { multi_lang: true };

/**
 * Part A of the Multilingual page: a MULTILINGUAL FORM (`is-multi-lang` with `lang-list`). The form selector is
 * the one language choice; a translated field only shows a mark with the language being edited.
 */
export const multilingualSchema: DemoSchema = [
  {
    type: 'text',
    key: 'title',
    label: L('Title', 'Назва', 'Titel'),
    placeholder: L('The product title', 'Назва товару', 'Der Produkttitel'),
    rules: 'required:all',
    options: translated,
    description: L(
      'multi_lang field with "required:all": only English is filled, so validate says "(UK, DE)".',
      'Поле multi_lang з "required:all": заповнена лише англійська, тож validate скаже «(UK, DE)».',
      'multi_lang-Feld mit "required:all": nur Englisch ist gefüllt, validate meldet "(UK, DE)".'
    )
  },
  {
    type: 'textarea',
    key: 'summary',
    label: L('Summary', 'Опис', 'Zusammenfassung'),
    rows: 3,
    placeholder: L('A few sentences', 'Кілька речень', 'Ein paar Sätze'),
    options: translated
  },
  {
    type: 'rich-text',
    key: 'body',
    label: L('Body (rich text)', 'Текст (rich text)', 'Text (Rich Text)'),
    description: 'Drawn by the demo editor engine, still one value per language.',
    options: translated
  },
  { type: 'url', key: 'landing', label: L('Landing page', 'Сторінка', 'Zielseite'), options: translated },
  {
    type: 'text',
    key: 'sku',
    label: 'SKU (not translated)',
    description: 'No multi_lang: one plain value, no language mark.'
  },
  {
    type: 'multilang-section',
    key: 'seo',
    label: L('SEO (one block per language)', 'SEO (по блоку на мову)', 'SEO (ein Block pro Sprache)'),
    description: L(
      'Search-engine meta tags: each language gets its own title and description; stored as seo.<lang>.meta_title',
      'Мета-теги для пошукових систем: кожна мова має власні заголовок і опис; зберігається як seo.<lang>.meta_title',
      'Meta-Tags für Suchmaschinen: jede Sprache hat einen eigenen Titel und eine eigene Beschreibung; gespeichert als seo.<lang>.meta_title'
    ),
    inputs: [
      {
        type: 'text',
        key: 'meta_title',
        label: L('Meta title', 'Meta-заголовок', 'Meta-Titel'),
        description: L(
          'Shown in the browser tab and search results, up to 60 characters',
          'Показується у вкладці браузера та в результатах пошуку, до 60 символів',
          'Wird im Browser-Tab und in den Suchergebnissen angezeigt, bis zu 60 Zeichen'
        )
      },
      {
        type: 'textarea',
        key: 'meta_description',
        label: L('Meta description', 'Meta-опис', 'Meta-Beschreibung'),
        rows: 2,
        description: L(
          'Shown under the title in search results, up to 160 characters',
          'Показується під заголовком у результатах пошуку, до 160 символів',
          'Wird unter dem Titel in den Suchergebnissen angezeigt, bis zu 160 Zeichen'
        )
      }
    ]
  }
];

/** Part A starts with: en and uk filled, the title in English only (the required:all message names UK and DE). */
export const multilingualSample: Record<string, any> = {
  title: { en: 'Hello' },
  summary: { en: 'A short summary.', uk: 'Короткий опис.' },
  body: { en: '<p>Hello <b>world</b></p>', uk: '<p>Привіт</p>' },
  landing: { en: 'https://example.com/en', uk: 'https://example.com/uk' },
  sku: 'BOOT-001',
  seo: {
    en: {
      meta_title: 'Waterproof hiking boots | Example Shop',
      meta_description: 'Light waterproof boots for long trails: free delivery and 30 days to return them.'
    },
    uk: {}
  }
};

interface TranslatableSample {
  type: string;
  label: ReturnType<typeof L>;
  /** The seeded values of en and uk; de is left empty, so its dot shows an empty ring. */
  values: [unknown, unknown];
  extra?: Record<string, any>;
}

/** The nine types that can be translated (`MULTI_LANG_TYPES`), one sample each. */
const TRANSLATABLE: TranslatableSample[] = [
  { type: 'text', label: L('Name', 'Назва', 'Name'), values: ['Hiking boots', 'Туристичні черевики'] },
  {
    type: 'textarea',
    label: L('Description', 'Опис', 'Beschreibung'),
    values: ['Light and waterproof.', 'Легкі та водонепроникні.'],
    extra: { rows: 2 }
  },
  {
    type: 'rich-text',
    label: L('Rich text', 'Rich text', 'Rich Text'),
    values: ['<p>Hello <b>world</b></p>', '<p>Привіт</p>']
  },
  {
    type: 'editor',
    label: L('Editor text', 'Текст редактора', 'Editortext'),
    values: ['<p>Editor text</p>', '<p>Текст</p>']
  },
  {
    type: 'url',
    label: L('Landing page', 'Сторінка', 'Zielseite'),
    values: ['https://example.com/en', 'https://example.com/uk']
  },
  {
    type: 'email',
    label: L('Contact email', 'Контактна пошта', 'Kontakt-E-Mail'),
    values: ['hello@example.com', 'pryvit@example.ua']
  },
  { type: 'tel', label: L('Phone', 'Телефон', 'Telefon'), values: ['+49 30 1234567', '+380 44 123 4567'] },
  { type: 'search', label: L('Search keyword', 'Ключове слово', 'Suchbegriff'), values: ['shoes', 'взуття'] },
  { type: 'tags', label: L('Tags', 'Теги', 'Schlagwörter'), values: [['news', 'sale'], ['новини']] }
];

const keyOf = (type: string) => type.replace(/-/g, '_');

/**
 * Part B of the Multilingual page: TRANSLATABLE FIELDS IN AN ORDINARY FORM (no `is-multi-lang`, only a `lang-list`):
 * one `multi_lang` field per translatable type, each with its own language switch.
 */
export const translatableFieldsSchema: DemoSchema = TRANSLATABLE.map(sample => ({
  type: sample.type,
  key: keyOf(sample.type),
  label: sample.label,
  ...(sample.extra || {}),
  options: translated
}));

/** Part B starts with: en and uk filled (a filled dot each), de empty (an empty ring). */
export const translatableFieldsSample: Record<string, any> = Object.fromEntries(
  TRANSLATABLE.map(sample => [keyOf(sample.type), { en: sample.values[0], uk: sample.values[1] }])
);

/** The sample the Playground page starts with (the page keeps what the user types as text). */
export const playgroundSample = JSON.stringify(
  [
    { type: 'text', key: 'name', label: 'Name', rules: 'required|min:2', placeholder: 'Your name' },
    { type: 'email', key: 'email', label: 'Email', rules: 'required|email' },
    {
      type: 'select',
      key: 'plan',
      label: 'Plan',
      items: [choice('free', 'Free'), choice('pro', 'Pro')],
      value: 'free'
    },
    { type: 'checkbox', key: 'terms', label: 'I agree to the terms' }
  ],
  null,
  2
);

/** The schemas a spec checks (the remote one is built with a stub backend). */
export const demoSchemas: Record<string, DemoSchema> = {
  kitchenSink: kitchenSinkSchema,
  validation: validationSchema,
  structures: structuresSchema,
  formState: formStateSchema,
  theming: themingSchema,
  adapter: adapterSchema,
  multilingual: multilingualSchema,
  translatableFields: translatableFieldsSchema,
  playground: JSON.parse(playgroundSample)
};
