/** English texts of the demo chrome. `backticks` mark code (see components/T.vue). */
export const en = {
  'brand.demo': 'demo',
  'nav.label': 'Demo pages',
  'nav.kitchen': 'Kitchen sink',
  'nav.validation': 'Validation',
  'nav.structures': 'Structures',
  'nav.formState': 'Form state',
  'nav.remote': 'Remote data',
  'nav.multilingual': 'Multilingual',
  'nav.theming': 'Theming',
  'nav.adapters': 'Adapters',
  'nav.playground': 'Playground',

  'bar.label': 'Global settings',
  'bar.dark': 'Dark',
  'bar.rtl': 'RTL',
  'bar.adapter': 'Adapter',
  'bar.language': 'UI language',
  'bar.disabled': 'Disabled',
  'bar.readonly': 'Read-only',
  'bar.loading': 'Loading {name}...',
  'bar.unavailable': 'unavailable: {reason}',

  'common.loading': 'Loading...',
  'common.model': 'Model (JSON)',
  'btn.validate': 'Validate',
  'btn.submit': 'Submit',

  'kitchen.intro':
    'One field per input type of the registry (`INPUT_TYPES`, {n} types). The list is built from the registry, so a type added to the library appears here by itself. Pick an adapter in the header to see every type drawn by it.',

  'validation.intro':
    'Validation runs on every change and on blur; an error is shown once a field was touched (left), or after `validate()` / `submit()`. Try leaving a field empty. The language selector in the header changes the messages.',
  'validation.clear': 'Clear server errors',
  'validation.server': 'Simulated server responses',
  'validation.serverHint': 'Each button hands a response body to `setErrors()`, as a catch block would.',
  'validation.laravel': '422, Laravel shape',
  'validation.jsonApi': '422, JSON:API (errorAdapter)',
  'validation.problem': '422, RFC 7807 (errorAdapter)',
  'validation.network': 'Network error (not a validation error)',
  'validation.vat':
    'The Laravel body also names `billing.vat`, which no field renders: it appears as a form-level message under the fields, and does not block the form.',

  'structures.intro':
    'List (add, remove, reorder, `minItems`), Tabs, a keyed Section (nested data), Columns, and conditions on `visible` / `disabled` / `required`.',

  'formState.title': 'Form state API',
  'formState.intro':
    'The form is driven through a template ref: `validate()`, `submit()`, `reset()`, and the `busy` / `disabled` / `readonly` props. `fieldMeta` (touched / dirty / valid) and the model update live.',
  'formState.events': 'Events',
  'formState.nothing': 'Nothing yet.',
  'formState.global':
    'The header switches Disabled and Read-only apply to this form too; these local ones add to them.',

  'remote.intro':
    '`optionsSource` and `upload` are two small contracts, so any backend plugs in. Here the backend is a fake async function (no network): a request log shows what the form asked for.',
  'remote.log': 'Fake backend log',
  'remote.noCalls': 'No calls yet.',

  'theming.intro':
    'The form reads CSS custom properties (`--efi-*`). Dark mode is the attribute `data-theme="dark"`, right-to-left is `dir="rtl"`; both are set on `<html>`, so the whole demo follows.',
  'theming.switches': 'Switches',
  'theming.dark': 'Dark mode',
  'theming.rtl': 'Right-to-left',
  'theming.global': 'The same switches are in the header and apply to every page.',
  'theming.tokens': 'Token overrides',
  'theming.reset': 'Reset tokens',

  'adapters.intro':
    'The same schema drawn by all four adapters at once, in four columns. Every column is its own form; the model is shared, so typing in one shows in all of them (and in the JSON below).',
  'adapters.note':
    "Globally (every other page) only the stylesheet of the adapter chosen in the header is loaded; the others are loaded on demand and switched off. This page switches all of them on at once, so the frameworks may restyle each other here (Tailwind's reset in particular).",

  'ml.intro1':
    'The library has two multilingual modes, and the page shows each in its own form. A multilingual form (`is-multi-lang`) edits one language at a time for the whole form; translatable fields in an ordinary form each choose their own language. A translated field has `options: { multi_lang: true }`; only text content and per-language links or contacts can be translated: text, textarea, rich-text, editor, url, email, tel, search, tags. `validateSchema()` reports the flag on any other type, and the form ignores it.',
  'ml.partA.title': 'A multilingual form (`is-multi-lang`)',
  'ml.partA.text':
    'One language for the whole form, chosen at the top with the "Content language" selector. The fields do not choose a language: each translated field only shows a mark with the language it is editing, and the SEO block below has its own language tabs.',
  'ml.partB.title': 'Translatable fields in an ordinary form',
  'ml.partB.text':
    'No form language here: each translatable field chooses its own, with the small switch next to its label. The highlighted button is the language being edited (German is empty everywhere).',
  'ml.intro2':
    'The data format is an object by language code: `{ title: { en: "Hello", uk: "Привіт", de: "Hallo" } }`. Fields inside a `MultiLangSection` are stored per language under the section\'s key: `{ seo: { en: { meta_title }, uk: { ... } } }`.',
  'ml.intro3':
    'The built-in texts and messages follow the UI language of the header; the language selector of the form picks the content language being edited. `required:all` checks every language of `lang-list`, and the message names the missing ones, for example "(UK, DE)". Labels, placeholders and descriptions can be given per language too (`label: { en, uk, de }`): they follow the UI language of the header, then the content language, then `en`.',
  'ml.validate': 'Validate',
  'ml.valid': 'validate(): valid.',
  'ml.invalid': 'validate(): invalid - {fields}',

  'pg.title': 'Schema playground',
  'pg.intro':
    'Edit the schema as JSON. The form on the right is drawn from the last valid schema; `validateSchema()` reports what is wrong with the current text.',
  'pg.schema': 'Schema (JSON)',
  'pg.form': 'Form',
  'pg.result': 'validateSchema()',
  'pg.valid': 'valid',
  'pg.parseError': 'Invalid JSON: {message}. The form still shows the last valid schema.',
  'pg.errors': '{n} problem(s).',
  'pg.kept': 'The form shows the last schema without problems.',
  'pg.reset': 'Reset to the sample'
};
