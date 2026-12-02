# vue-edit-form-inputs

A Vue 3 form input library with TypeScript support, adapter-based UI framework integration, and a fluent builder API.

## Features

- **Vue 3 only** — Vue 2.7 support ended; the last Vue 2.7 line is the `vue2-last` git tag (see [CHANGELOG.md](CHANGELOG.md))
- **33 Input Types** — text, email, password, search, tel, url, number, textarea, select, combobox, checkbox, checkbox-group, radio, switch, range, spin-number, date, date-time, date-range, time, color, color-palette, gradient, file, image, tags, rich-text, editor, code, map, button, button-toggle-group, hidden
- **7 Structure Components** — section, columns, tabs, multilang-section, list, compact-list, switch-section
- **Multiple UI Adapters** — Bootstrap Vue Next, Vuetify 3, Tailwind, native HTML5
- **Multi-language Support** — Built-in i18n per-field
- **Validation System** — Required, email, url, min/max, regex, and custom rules
- **Builder API** — Fluent `InputBuilder` for programmatic schema construction
- **Plugin System** — Register custom input components

## Installation

```bash
npm install vue-edit-form-inputs
```

Public on [npm](https://www.npmjs.com/package/vue-edit-form-inputs), MIT licensed, no scope and no
registry configuration. It ships ES modules (`.mjs`) and CommonJS (`.cjs`) with TypeScript declarations
for both, has **no runtime dependency**, and is tree-shakeable: importing one name from the root
(`import { parseRules } from 'vue-edit-form-inputs'`) bundles a few KB, not the library
(`"sideEffects"` is limited to the CSS and the adapter entries).

The heavy field types and structures (the combobox, `color-palette`, `gradient`, `map`, `image`, `code`, `editor`,
`rich-text`, `date-range`, `List`, `CompactList`, `MultiLangSection`, `Accordion`, `Tabs`) load on first use, one chunk
each, so a form of basic fields does not ship them. The components exported from the root are the real ones;
`install()` registers the lazy wrappers.

### Peer dependencies

| Package | Version | Needed |
|---|---|---|
| `vue` | `^3.3.0` | always (Vue 3 only) |
| `bootstrap-vue-next` | `^1.2.0` | only if you import `vue-edit-form-inputs/adapters/bootstrap-vue3` |
| `bootstrap` | `^5.0.0` | with `bootstrap-vue-next` (its CSS) |
| `vuetify` | `^3.0.0` | only if you import `vue-edit-form-inputs/adapters/vuetify3` |

The UI frameworks are optional peers: a project that installs none of them works, with the built-in
`native` adapter (plain HTML). The `tailwind` adapter needs no package (it emits Tailwind classes;
your Tailwind build must scan them). The package has no Node runtime requirement; developing it (tests, build) needs Node 20.19 or newer.

## Quick Start

A fresh Vite + Vue 3 app (`npm create vite@latest my-app -- --template vue-ts`):

```bash
cd my-app
npm install vue-edit-form-inputs
```

`src/main.ts` - import the stylesheet once (it styles the native fields and the structures):

```ts
import { createApp } from 'vue'
import 'vue-edit-form-inputs/style.css'
import App from './App.vue'

createApp(App).mount('#app')
```

`src/App.vue`:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { EditFormInputs } from 'vue-edit-form-inputs'

const formData = ref({ name: '', email: '' })

const schema = [
  { type: 'text', key: 'name', label: 'Name', rules: ['required'] },
  { type: 'email', key: 'email', label: 'Email', rules: ['required', 'email'] }
]
</script>

<template>
  <EditFormInputs v-model="formData" :schema="schema" />
</template>
```

That is a working form: no plugin, no UI framework. The default adapter is `native` (plain HTML).

**The plugin is optional.** Use it for app-wide options (`httpGet`, the UI adapter, `componentPrefix`) and to
register the components globally:

```ts
import EditFormInputsPlugin from 'vue-edit-form-inputs'

createApp(App).use(EditFormInputsPlugin, { httpGet: (url) => api.get(url) }).mount('#app')
```

### Optional: bootstrap-vue-next

```bash
npm install bootstrap bootstrap-vue-next
```

```ts
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css'
import 'vue-edit-form-inputs/style.css'
import EditFormInputsPlugin from 'vue-edit-form-inputs'
import 'vue-edit-form-inputs/adapters/bootstrap-vue3'   // registers the bootstrap fields, once

createApp(App).use(EditFormInputsPlugin, { uiAdapter: 'bootstrap3' }).mount('#app')
```

(bootstrap-vue-next itself needs its own setup in your app, see its docs.) Vuetify is the same with
`vue-edit-form-inputs/adapters/vuetify3` and `uiAdapter: 'vuetify3'`. See [UI Adapters](#ui-adapters).

### Optional: a script tag (no bundler)

`import 'vue-edit-form-inputs/auto'` installs the plugin on a global `Vue` (the browser-global build's
`Vue.use`). It is its own entry so the root has no side effect.

## Builder API

```javascript
import { InputBuilder } from 'vue-edit-form-inputs'

const schema = [
  InputBuilder.text('name').setLabel('Name').required().toSchema(),
  InputBuilder.email('email').setLabel('Email').required().toSchema(),
  InputBuilder.select('role').setLabel('Role').setItems(['Admin', 'User']).toSchema(),
  InputBuilder.section('address').setLabel('Address').setInputs([
    InputBuilder.text('street').setLabel('Street').toSchema(),
    InputBuilder.text('city').setLabel('City').toSchema(),
  ]).toSchema()
]
```

## UI Adapters

The package root renders every field with plain HTML. A UI framework's field components are an
**opt-in entry**: import the one your application uses, once (for example next to `app.use`), and
name it in `uiAdapter` (the install option or the `ui-adapter` prop). Nothing else is imported, so an
application never installs (or stubs) a framework it does not use. Vuetify and
bootstrap-vue-next are optional peer dependencies.

| Entry to import | `uiAdapter` | Framework |
|---|---|---|
| — (built in; **the default**) | `native` | plain HTML5 |
| `vue-edit-form-inputs/adapters/bootstrap-vue3` | `bootstrap3` (also `bootstrap`, `bootstrap-vue`, `bootstrap-vue3`, `bootstrap-vue-next`) | bootstrap-vue-next |
| `vue-edit-form-inputs/adapters/vuetify3` | `vuetify3` (also `vuetify`) | Vuetify 3 |
| `vue-edit-form-inputs/adapters/tailwind` | `tailwind` | Tailwind CSS classes |
| `vue-edit-form-inputs/adapters/native` | `native` | (the same as built in; for symmetry) |

```js
import EditFormInputsPlugin from 'vue-edit-form-inputs'
import 'vue-edit-form-inputs/adapters/vuetify3'

app.use(EditFormInputsPlugin, { uiAdapter: 'vuetify3' })
```

The accent colour of the native components is the CSS variable `--efi-color-primary` (fallback `#0066cc`):
`:root { --efi-color-primary: #7c3aed }`; every other colour, radius, spacing and font is a token too, with a dark palette and RTL support - see [Theming](#theming).

A field whose adapter entry was not imported renders its native markup, and the console names the
entry to import. Each field's adapter component is loaded when a field first renders with it. A
custom framework registers its own components with `registerAdapterPack({ key, components })`
(exported from the root; `components` is keyed by input type - `text`, `select`, ... - and
`structure/<Name>` for `Section`, `Tabs`, `List`, `MultiLangSection`).

## Theming

EFI's own markup and styles carry no framework assumptions: the core form shell (labels, help text, errors, check/radio/switch,
buttons, alerts, cards, rows) uses `efi-*` classes styled by the package, every colour, radius, spacing, font and border reads a
CSS custom property, directions are logical properties (RTL), and a dark palette is one attribute away. It works on a project with
no CSS framework at all; with the `bootstrap3` adapter the Bootstrap class names ride along on the same elements (see below).

The package's stylesheet (`vue-edit-form-inputs/style.css`, bundled with the components) includes the tokens
(`src/styles/_tokens.scss`, the one documented list) and the core classes (the other partials of `src/styles/`, entry `efi.scss`).
The sources are SCSS; the values stay CSS custom properties, so a host themes at runtime with plain CSS.

### Tokens

Set a token on `:root`, or on any ancestor of a form, to restyle every control that reads it:

```css
:root {
  --efi-color-primary: #7c3aed;   /* buttons, active tab, focus accent */
  --efi-radius: 0.5rem;
  --efi-font-family: system-ui, sans-serif;
}
```

Every use is `var(--efi-token, <the classic value>)`: **with nothing set the form looks exactly as it always did**. The "light"
column below is the representative classic value (a few tokens stand for slightly different shades in different components, so
the file declares no light values on `:root`; it declares the dark palette only).

| Colour token | Light (default) | Dark | Used for |
|---|---|---|---|
| `--efi-color-primary` | `#0066cc` | `#4c9aff` | Brand / action colour (buttons, active tab, focus accents) |
| `--efi-color-primary-hover` | `#0052a3` | `#7ab3ff` | Hover/pressed state of primary |
| `--efi-color-primary-soft` | `#f0f5ff` | `#16263d` | Tinted background for selected rows |
| `--efi-color-on-primary` | `#fff` | `#0b1220` | Text on a primary / danger / info filled background |
| `--efi-color-secondary` | `#6c757d` | `#8b95a1` | Neutral filled action |
| `--efi-color-danger` | `#dc3545` | `#ff6b78` | Errors, destructive actions |
| `--efi-color-danger-hover` | `#c82333` | `#ff8a94` | Hover of danger |
| `--efi-color-danger-soft` | `#f8d7da` | `#3a1d21` | Error alert background |
| `--efi-color-danger-soft-text` | `#721c24` | `#ffb3ba` | Text on danger-soft |
| `--efi-color-danger-soft-border` | `#f5c6cb` | `#5a2a30` | Border of danger-soft |
| `--efi-color-danger-ring` | `rgba(220, 53, 69, 0.25)` | `rgba(255, 107, 120, 0.35)` | Focus ring of an invalid control |
| `--efi-color-required` | `#b02a37` | `#ff8a94` | The required-field asterisk |
| `--efi-color-info` | `#17a2b8` | `#4fc3d9` | Info actions |
| `--efi-color-info-hover` | `#138496` | `#7fd6e6` | Hover of info |
| `--efi-color-info-soft` | `#d1ecf1` | `#14323a` | Info alert background |
| `--efi-color-info-soft-text` | `#0c5460` | `#9fe0ec` | Text on info-soft |
| `--efi-color-info-soft-border` | `#bee5eb` | `#245560` | Border of info-soft |
| `--efi-color-success` | `#198754` | `#4cc38a` | Success |
| `--efi-color-success-soft` | `#d4edda` | `#16301f` | Success alert background |
| `--efi-color-success-soft-text` | `#155724` | `#9be2b8` | Text on success-soft |
| `--efi-color-success-soft-border` | `#c3e6cb` | `#25512f` | Border of success-soft |
| `--efi-color-warning` | `#ffc107` | `#ffd34d` | Warning |
| `--efi-color-warning-soft` | `#fff3cd` | `#3a3014` | Warning alert background |
| `--efi-color-warning-soft-text` | `#856404` | `#ffe08a` | Text on warning-soft |
| `--efi-color-warning-soft-border` | `#ffeaa7` | `#5a4a1c` | Border of warning-soft |
| `--efi-color-text` | `#333` | `#e6e9ee` | Body text of controls and labels |
| `--efi-color-text-muted` | `#666` | `#9aa4b2` | Help text, placeholders, secondary text |
| `--efi-color-surface` | `#fff` | `#1b1f27` | Control and card background |
| `--efi-color-surface-muted` | `#f5f5f5` | `#262b35` | Disabled / header / zebra background |
| `--efi-color-surface-inverse` | `#343a40` | `#e6e9ee` | Dark surface (tooltips) |
| `--efi-color-border` | `#ddd` | `#3a414d` | Control and card borders |
| `--efi-color-border-strong` | `#999` | `#5b6572` | Emphasised border (hover, handles) |
| `--efi-color-hover` | `rgba(0, 0, 0, 0.05)` | `rgba(255, 255, 255, 0.08)` | Hover background of ghost buttons |
| `--efi-color-shadow` | `rgba(0, 0, 0, 0.15)` | `rgba(0, 0, 0, 0.55)` | Shadow colour |
| `--efi-color-focus` | `#80bdff` | `#4c9aff` | Border colour of a focused control |
| `--efi-color-focus-ring` | `rgba(0, 123, 255, 0.25)` | `rgba(76, 154, 255, 0.4)` | Focus ring colour |

| Other token | Default | Used for |
|---|---|---|
| `--efi-radius` | `0.25rem` | Corner radius of controls and cards |
| `--efi-radius-lg` | `0.5rem` | Corner radius of panels |
| `--efi-spacing-1` | `0.25rem` | Smallest gap |
| `--efi-spacing-2` | `0.5rem` | Gap between a label and its control, inline gaps |
| `--efi-spacing-3` | `0.75rem` | Control padding |
| `--efi-spacing-4` | `1rem` | Gap between fields |
| `--efi-spacing-5` | `1.5rem` | Gap between sections |
| `--efi-font-family` | `inherit` | Font of labels, controls and messages |
| `--efi-font-family-mono` | `"Courier New", Courier, monospace` | Code input font |
| `--efi-font-size` | `1rem` | Control text size |
| `--efi-font-size-sm` | `0.875rem` | Help text, error text, badges |
| `--efi-font-weight-label` | `500` | Label weight |
| `--efi-line-height` | `1.5` | Control line height |
| `--efi-border-width` | `1px` | Control border width |
| `--efi-border-style` | `solid` | Control border style |
| `--efi-focus-ring-width` | `2px` | Width of the keyboard focus outline |
| `--efi-focus-ring-offset` | `1px` | Offset of the keyboard focus outline |
| `--efi-chevron-image` | grey chevron `url()` | Arrow of the language `<select>`; the dark palette swaps in a light one |

The legacy names `--efi-fg`, `--efi-bg`, `--efi-border`, `--efi-muted`, `--efi-surface`, `--efi-accent` still work (they are the
next fallback of `--efi-color-text`, `-surface`, `-border`, `-text-muted`, `-surface-muted`, `-primary`).
The native adapters use the shell's `efi-control` class, so there are no Sass variables to override: theme with the tokens above.

### Following the host's framework theme

On the Bootstrap and Vuetify adapters the form root carries `efi-adapter-bootstrap3` / `efi-adapter-vuetify3`, which declares host
defaults from the framework's own variables (`--efi-host-color-primary: var(--bs-primary)`, `rgb(var(--v-theme-primary))`, and likewise
danger, info, success, warning, text, surface, border...). Every colour read is `var(--efi-color-x, var(--efi-host-color-x, <literal>))`,
so the order is: a `--efi-color-*` you set on `:root` or any ancestor, then the framework theme, then EFI's own default. A host theme (a
brown Bootstrap primary, a Vuetify theme) therefore reaches the buttons, focus rings and alerts with no `--efi-*` set, and any
`--efi-*` override from the Theming section above still wins on every adapter. The hover, focus and ring shades follow an overridden
primary / danger / info. The native and Tailwind adapters have no framework theme and keep the plain token defaults. In dark mode EFI's
own palette (`--efi-color-*`) wins over the framework's dark variables, also under `data-bs-theme="dark"`; set colours inside the dark
selector to change them.

### Dark mode

```html
<html data-theme="dark">          <!-- or any ancestor of the form: the colour tokens switch to the dark palette -->
<html data-bs-theme="dark">       <!-- a Bootstrap 5.3 host: EFI follows it -->
<div class="v-theme--dark">…</div> <!-- a Vuetify 3 host (v-app / theme wrapper) -->
<html class="dark">               <!-- a Tailwind host with darkMode: 'class' -->
<div class="efi-auto-dark">…</div> <!-- opt-in: follows the visitor's prefers-color-scheme: dark -->
```

The dark palette applies under `[data-theme="dark"], [data-bs-theme="dark"], .v-theme--dark, .dark` (and sets `color-scheme: dark`,
so native date pickers and scrollbars follow). Nothing switches by itself: a page with none of these is unchanged. Override single
dark values under the same selector list, e.g. `[data-theme="dark"], .dark { --efi-color-primary: #a78bfa }`.
A light island inside a dark page (`[data-bs-theme="light"]`, `.v-theme--light` or `[data-theme="light"]` under a dark ancestor) resets
the dark tokens to `initial`, so the form there falls back to its light values; re-declare custom tokens on the island itself.

### Right-to-left

EFI's styles use logical properties only (`margin-inline-*`, `padding-inline-*`, `inset-inline-*`, `border-inline-*`,
`border-start-start-radius`, `text-align: start|end`), so `<html dir="rtl">` (or `dir="rtl"` on any ancestor) mirrors the form with
no extra CSS. The chevrons painted as background images move to the start side under `[dir='rtl']`; give a directional icon the
class `efi-flip-rtl` to mirror it.

### Bootstrap

The core templates write `efi-*` classes (`efi-label`, `efi-feedback`, `efi-btn`, `efi-check`, ...). On a Bootstrap adapter
(`uiAdapter: 'bootstrap3'` / `bootstrap-vue3` / `bootstrap-vue-next`) the Bootstrap twin of each class is added next to it
(`efi-label form-label`, `efi-feedback invalid-feedback d-block`, `efi-btn btn`, ...; the map is `BOOTSTRAP_CLASS_MAP` in
`src/utils/shellClasses.ts`), so an application that styles Bootstrap classes keeps working. The `efi-*` rules have zero
specificity (`:where()`), so Bootstrap's own rules win on the same element. A nested form with no adapter of its own keeps the
outer form's.

### Plugging an editor (rich-text, code, editor) or a map

Without an engine these fields are plain controls and say nothing to the end user: **rich-text / code / editor** render a
textarea, **map** renders latitude/longitude fields (no default city). The developer sees one dev-console warning per kind
(never in production). To plug a real editor, register an *engine* (a tiny adapter around Quill, CodeMirror, Monaco, Leaflet, ...)
and name it per field or make it the default:

```ts
import { registerEditorEngine, registerMapEngine } from 'vue-edit-form-inputs'

registerEditorEngine('quill', {
  mount(el, value, opts, onChange) {             // opts: { kind: 'rich-text'|'code'|'editor', language, readonly, disabled, placeholder, ...engineOptions }
    const quill = new Quill(el, { readOnly: opts.readonly || opts.disabled })
    quill.root.innerHTML = value
    quill.on('text-change', () => onChange(quill.root.innerHTML))
    return {
      getValue: () => quill.root.innerHTML,
      setValue: v => { quill.root.innerHTML = v },
      destroy: () => quill.off('text-change'),
    }
  },
})

registerMapEngine('leaflet', {
  mount(el, point /* { lat, lng } | null */, opts, onChange /* ({ lat, lng }) */) { /* draw the map, call onChange on a click */ return { getValue, setValue, destroy } },
})
```

```js
{ key: 'body', type: 'rich-text', options: { engine: 'quill', engineOptions: { /* handed to mount() in opts */ } } }
{ key: 'snippet', type: 'code', options: { engine: 'codemirror', language: 'json' } }
{ key: 'place', type: 'map', options: { engine: 'leaflet' } }
```

An engine registered under the name `'default'` serves every field that names none. While an engine runs, the textarea is hidden
(the map's coordinate fields stay as the typed, accessible input) and changes flow back through `update:modelValue`; `destroy()`
runs when the field unmounts. An engine name that was never registered logs a dev warning and the field keeps its textarea. The
engine registries (`registerEditorEngine`, `registerMapEngine`, `get…`, `list…`) are exported from the package root. To replace the
whole field instead, register a component for the type with the plugin registry (`pluginRegistry.register({ name: 'my-editor', type: 'editor', component })`).

## Data Modes

### Flatten mode (default)

All fields are stored at top level:

```javascript
// schema: [{ type: 'text', key: 'name' }, { type: 'text', key: 'email' }]
formData = { name: 'Alice', email: 'alice@example.com' }
```

### Structured mode

Sections create nested objects:

```javascript
// schema: [{ type: 'section', key: 'profile', inputs: [{ type: 'text', key: 'name' }] }]
formData = { profile: { name: 'Alice' } }
```

Enable with `:is-flatten="false"`.

The flatten default is unified across install, composable and component: `defaultInstallOptions`
(`src/install.ts`), the `resolveIsFlatten()` fallback in `useEditFormInputs`, and the
`EditFormInputs` component all resolve `is-flatten` / `options.isFlatten` to the same default.
`docs/FLATTEN_MODE.md` documents the same default as this section.

The schema builders keep their own, separate default: `SchemaBuilder` and `EditFormInputsBuilder`
both start from `isFlatten: false` (Structured), and `SchemaBuilder.createFlattened()` opts into
Flatten explicitly.

**Deprecated legacy event aliases.** On every data change the component still emits the legacy
`update:data` and `input` events alongside the modern `update:modelValue`. They are kept for
backward compatibility only and are deprecated: use `v-model` / `update:modelValue`.

## Multi-language Support

```javascript
const schema = [
  {
    type: 'text',
    key: 'title',
    label: 'Title',
    options: { multi_lang: true }
  }
]

// Data format:
formData = { title: { en: 'Hello', uk: 'Hello' } }
```

`options.multi_lang` and `multiLang: true` both mark a field as translatable.

**Two modes, kept apart.** Which one a form is in decides what a translatable field draws next to its label:

| | Mode 1: a multilingual form | Mode 2: individual translatable fields |
|---|---|---|
| How | `is-multi-lang` (or `options.isMultiLang`), or a form nested in one (a Section, Tabs, Columns, List inside it) | an ordinary form (no `is-multi-lang`) with fields that have `options.multi_lang: true` |
| Who chooses the language | only the form: one labelled selector at the top ("Content language"), or the tabs of a `MultiLangSection` | each field, with its own switch |
| Next to a translatable field's label | a static language mark (`efi-lang-badge`, the code of the current language) | the language switch (below) |
| A field's language | the form's, always; a field cannot choose its own | its own choice, else the first language of its `availableLanguages` / the form's `lang-list` (or `en`) |

**Mode 1, a multilingual form.** The form shows one selector at the top, labelled "Content language" (UI locale: "Мова вмісту",
"Inhaltssprache", "Langue du contenu"). It sets the language of every translatable field, which only shows the mark. There is
no per-field language choice, and one left over from before cannot stick (the form language is what a field reads and writes).

**Mode 2, individual translatable fields.** Next to the label of every `multi_lang` field the form draws a compact switch: a
`role="group"` named "Language of <label>" with one small button per language (the field's `availableLanguages`, else the
form's `lang-list`, else en and uk). The pressed button (`aria-pressed="true"`) is the language being edited; the field starts
on the first language of the list. Whether a language has a value is not drawn on the button (the pressed state is the only highlight); it is said
in its `aria-label` and `title` ("UK - empty", "EN - filled"; translated with the UI `locale`). A click changes that one field
only. It looks right on every adapter (`efi-*` classes and `--efi-*` tokens, light and dark; the bootstrap3 adapter adds
`btn-group` / `btn` / `active`). The switch replaces the old selector of the native text control (`languageSelectorPosition`);
they never appear together. `options: { languageSwitch: false }` falls back to the static mark.

**MultiLangSection.** Its language tabs are a real tablist on every adapter (`role="tablist"` / `role="tab"` / `aria-selected`,
the adapter's active class, arrow keys). Each tab shows the same filled / empty dot as the field switch, the panel is labelled by
its tab and opens with a caption "Editing: Українська". The tabs are the only language choice below the section: a field inside
shows neither a switch nor a mark, and a `multi_lang` flag there is ignored (the data is per language already). A section reads
only its own key (`{ seo: { en: {...}, uk: {...} } }`): data of the sibling fields is never copied into it. A keyless section is
flat (`{ field: { en, uk } }`), and a keyed one can opt in with `options: { flat: true }`. Its `description` is rendered under
the legend; `label` and `description` may be language maps.

**Data format.** A translatable field holds one object, language code to value: `{ title: { en: 'Hello', uk: 'Привіт' } }`. The
value of each language keeps the type of the field: a tag list stays an array (`{ en: ['a'], uk: ['b'] }`). A language the object
lacks is `undefined` (the control shows empty). `required:all` and every other rule read the whole object from the form data.

**One place hands a field its language.** The form gives the field component only the value of its language (`value[lang]`), on
every adapter, and writes what the field emits into that language, keeping the others. A field does not need to know about
languages.

**Translatable types.** Only text content and per-language links or contacts: the allow-list `MULTI_LANG_TYPES` in
`src/schema/contract.ts` (the aliases `rich_text`, `richtext` count as `rich-text`):

`text`, `textarea`, `rich-text`, `editor`, `url`, `email`, `tel`, `search`, `tags`

Every other type is unsupported: a colour, a number, a choice, a date, a toggle, code, an upload, a map, a button, a password
and the structures (`color`, `gradient`, `color-palette`, `number`, `spin-number`, `range`, `select`, `combobox`, `checkbox`,
`switch`, `radio`, `checkbox-group`, `button-toggle-group`, `date`, `time`, `date-time`, `date-range`, `code`, `file`, `image`,
`map`, `hidden`, `button`, `password`, `tabs`, `section`, ...). `multi_lang` on them is a mistake: `validateSchema` reports it
(code `unsupported-multi-lang`, "only text content and links/contacts are translated"), and the form ignores it. The field is a
plain single value (not split per language, no switch, no mark, `required:all` checks it as it is), in a multilingual form
too. Use a `multilang-section` for a translated block of fields of any type.

The form's languages (the `lang-list` prop, or `options.langList`, when the form is multilingual or was given a list) reach every
field, including fields inside Section/Tabs/Columns/List (a nested form inherits its parent's list). `required:all` checks
them when the field names none of its own (rule params `required:all,en,uk` and the field's `availableLanguages` win),
and the message names the missing languages: `This field is required (RU)`.

### Per-language labels and texts

A `label`, `placeholder`, `helpText`, `description` and the option texts (`label` / `text` of the `items`) may be a plain
string or a language map:

```javascript
{ type: 'text', key: 'title', label: { en: 'Title', uk: 'Назва' }, placeholder: { en: 'Enter', uk: 'Введіть' } }
```

The form resolves a map to one string, in one place that every adapter goes through, in this order:

1. the UI language: the `locale` prop (the one that also drives the validation messages; empty `locale` follows the content language);
2. the current content language (the language being edited);
3. `en`;
4. the first non-empty value of the map.

So `locale="uk"` shows `Назва` whatever language is edited, and a language the map lacks falls back without rendering
`[object Object]`. The text follows a `locale` change on a mounted form.

## Form state API

A host drives the form through a template ref (the
component instance carries them) or through the `useEditFormInputs()` return value. Nothing here
changes an existing prop, event or method; it is all additive.

```vue
<template>
  <b-modal :busy="saving" @ok.prevent="save">
    <EditFormInputs
      ref="form"
      v-model="record"
      :schema="schema"
      :busy="saving"
      @submit="persist"
    />
  </b-modal>
</template>

<script>
export default {
  data: () => ({ record: {}, saving: false }),
  methods: {
    save() {
      // Validates (every field touched, nested forms included); emits `submit` only when valid,
      // otherwise emits `invalid` and focuses the first invalid field.
      this.$refs.form.submit()
    },
    async persist(data) {
      this.saving = true                     // fields, lists and switches locked, aria-busy on the form
      try {
        const saved = await api.save(data)
        this.$refs.form.reset(saved)         // the saved record becomes the new baseline: pristine
      } catch (error) {
        this.$refs.form.setErrors(error)     // a 422 body / Axios error: messages under the fields
      } finally {
        this.saving = false
      }
    }
  }
}
</script>
```

| Member | Semantics |
|---|---|
| `validate(): Promise<{ valid, errors }>` | Marks every field touched, validates this form and every visible nested form (Section, Tabs, List rows, ...). A server error shown on a field counts as invalid (as `validateInputs()` does). |
| `submit(): Promise<boolean>` | First drops the held server errors (they describe the previous attempt), then `validate()`; valid: emits `submit` with the data (without hidden fields under `clear-hidden`) and resolves `true`. Invalid: emits `invalid` with the errors, focuses the first invalid field, resolves `false`. A `busy` form, or a submit already in flight, resolves `false` without validating. |
| `reset(snapshot?)` | Restores the baseline, or loads `snapshot` and makes it the baseline. Clears touched, dirty, client and server errors, and cancels validations still waiting on their debounce timer (nested forms too); emits `update:modelValue`, so `v-model` follows. With an empty baseline the inputs' defaults are restored and become the baseline. Deep: nested objects of the baseline are never shared with the live data. |
| `setErrors(errorOrMap): boolean` / `clearErrors()` | The server-errors channel (same as the `errors` prop). Accepts only a validation-error shape: `{ field: msg \| [msgs] }`, a Laravel `{ errors }` body, or an Axios/Fetch error or response that holds one (`error.response.data.errors`, `response.data.errors`). It replaces the held errors and returns `true`; `setErrors({})` clears them. Anything else (a network error, a 500, a 401, an `Error`) is not a validation error: nothing is shown, the held errors stay, it returns `false`. A lone `{ message: '...' }` is an error body, not a field named "message". A field's server error clears on its next edit; nested forms show the keys of their own fields. |
| `unassignedErrors` / `unassignedMessages` | Server errors whose key no field of the form or of a nested form renders (`rows.1.cell`, a typo, a field the schema lacks). They are **not** field errors and do **not** make `errors`/`isValid` false (the user cannot fix them by editing, so they would block the form for good). The component shows the messages as a form-level alert (`.efi-form-errors`, `role="alert"`) under the fields; restyle it with the `form-errors` slot (`{ errors, messages }`). Cleared by the next `submit()`, `setErrors()`, `clearErrors()` or `reset()`. |
| `focusFirstInvalid(): Promise<boolean>` | After the next render, focuses the first field that shows an error, in document order (hidden fields skipped). |
| `fieldMeta` / `getFieldMeta(key)` | `{ touched, dirty, valid }` per field. **touched**: the user left the field (blur), or `validate()`/`submit()` covered it; typing does **not** touch (a message must not appear mid-word). Moving focus inside the same field (combobox to its option, input to its show-password button) is not leaving it. `reset()`, and a record the parent loads into a not-yet-edited form, clear it. **dirty**: the value differs (deep compare) from the baseline; `undefined`, `null` and `''` count as one empty value. **valid**: no client or server error. |
| `markTouched(key \| keys)`, `isDirty`, `isTouched`, `isSubmitting` | Helpers over the same state. |
| `hasChanges` | Now derived from dirty: true while any field differs from the baseline, false again after a reset or when every value is put back. |

**Server errors in other formats (`errorAdapter`).** `setErrors(error)` asks an adapter `(error) => { fieldPath: string[] } | null`
what the validation errors are (`null`: not a validation error - nothing is shown, the held errors stay, `false` is returned). Pass one
(`:error-adapter="jsonApiErrors"`) or an array (the first that answers wins; `app.provide('efiErrorAdapter', ...)` sets it app-wide).
Built in, exported from the package root: `laravelErrors` (default), `jsonApiErrors` (`errors[].source.pointer`, `/data/attributes/address/city` ->
`address.city`), `problemDetailsErrors` (RFC 7807/9457: `invalid-params: [{ name, reason }]`, `errors` map or array),
`issuesErrors` (zod/valibot/Standard Schema `issues: [{ path, message }]` -> `a.b.0.c`). An Axios error (`response.data`) or a response
(`data`) holding the body works for each. A key no field of the form renders goes to `unassignedErrors` (form-level message); an error
that names no field has the key `''`.

**Live validation and what is shown.** Validation always runs: on every change (debounced, `validation.debounceDelay`,
default 300 ms) and immediately on blur, from the first render on. `errors`, `isValid`, `fieldMeta.valid` and
`onValidationChange` are therefore always true to the data (an empty "add" form with required fields is invalid at once).
What the user **sees** is a separate rule (`visibleErrors`, which `hasErrors()`/`getErrorMessage()` and the markup read):
an error is shown when its field was touched (blur, `validate()`, `submit()`, or the explicit `validateInputs()`), or the
server reported it, and an error that is already shown stays until it is fixed. Option `validation.showErrors`
(`<EditFormInputs :validation="{ showErrors: always }">`, read when the form is created, also for its nested forms):
`touched` (default) or `always` (every error at once, e.g. to open an existing record with its problems visible).
A change to a field revalidates that field and every field that currently has an error (changing `password` clears the
error on `password_confirmation`); fields hidden by their `visible` condition are not validated and lose their errors.
A structure's own error (`rules: 'array|min:2'`, or `options.minItems`/`maxItems` on a list; `min`/`max`/`between` count array items) shows under the structure once `validate()`/`submit()` ran. A keystroke runs one field validation, never the whole form. A record the parent loads into a not-yet-edited form
shows no errors until its fields are touched; `reset()` drops pending checks, so no error comes back after it.

**Schema defaults.** A field's schema `value` (what the control shows) or `default` is written into the model when the form
initializes, so `validate()`/`submit()` and the emitted payload see what the user sees. Precedence: the incoming
`modelValue`/record wins over the schema `value`, which wins over the schema `default`; only a key the model lacks
(`undefined`) is filled - `null` and `''` are values and stay. The defaults belong to the baseline: the form is not dirty because of
them (`isDirty`, `hasChanges`), and `reset()` restores them. One `update:modelValue` announces them. Nested forms (Section, Tabs,
Columns, List rows) do the same for their fields. A record loaded later replaces the defaults it has keys for; a key it lacks falls back to the default.

**Ids.** A field's DOM id is `input_<key>_<index>__<form uid>`; the label's `for`, the error element (`...-error`) and
`aria-describedby` use the same string. The uid is one per `EditFormInputs` instance (a List row, a Section's nested form,
a second form on the page each have their own), derived from Vue's `useId()`, so it is unique and equal on the server and the
client (no `Math.random()`). Select by `[id^="input_name_0"]` or by `name`, not by the exact id. Several Vue apps on one page: set
`app.config.idPrefix` per app. checkbox-group options are `<group id>-opt-<n>`.

**The baseline** is the model the form was created with. While the user has not edited anything, a
new model from the parent (a record loaded after the form opened) becomes the baseline (and nothing
is touched), so loading a record never makes the form dirty; after an edit, a parent update counts as a change.

**`disabled` / `readonly` / `busy` props.** Propagated to every field, every nested form and the
structures' own controls (List add/remove/reorder, SwitchSection's switch, CompactList). A form
flag only adds a lock: when it is false, a field's own schema `disabled`/`readonly` still applies.
`readonly` keeps text-like fields readable and selectable (`readonly`); a control without a
readonly state in HTML (select, checkbox, switch, ...) is disabled instead.
`busy` is `disabled` plus `aria-busy="true"` on the form, and `submit()` is refused while it is
on. While any flag is on, user edits are dropped even from a control that ignores its prop
(programmatic `updateInputData`/`setInputValue` still write). A locked form gets the class
`efi-form--disabled` / `--readonly` / `--busy`; an unlocked form renders exactly as before.
Tabs and Accordion headers stay usable (navigation is not editing).

## Validation rules

A field's `rules` (also `validation`) is a Laravel-style string, an array, or a mix. `|` and a newline always separate rules; a
comma also does (the PHP `InputsBuilder` joins its rules with `,`), **except** when it continues a rule's own parameters:

```js
rules: 'required|between:1,10|in:a,b,c'              // 3 rules
rules: ['required', 'required_if:is_photo_need,true'] // 2 rules: required_if has the params is_photo_need, true
rules: 'required,between:1,10,email'                 // server-side builder: required, between(1,10), email
```

After a rule that has parameters, a comma-token that has no `:` and is not a known rule name belongs to that rule
(`in:a,b,c`); a token with `:` or the name of a built-in or registered rule starts a new one. `regex:` / `not_regex:`
keep everything up to their last `/`. Prefer `|` in hand-written schemas: it never needs this lookahead.

**Unknown rules are not silent.** A rule name nobody registered (a typo such as `requred`) used to pass. Now
`validation: { unknownRule: 'warn' | 'error' | 'ignore' }` (the `validation` prop; nested forms inherit it) decides:
`'warn'` (default) skips the rule and logs one `console.warn` per name in a non-production build; `'error'` makes the
field invalid (`Unknown validation rule: requred`); `'ignore'` is silent.

**Your own rules, per form.** The `rules` prop (nested forms - List rows, Tabs, Sections - inherit it; read when the form
is created) maps a rule name to `(value, params, ctx) => true | string | Promise<true | string>`: `true` is valid, a string
is the error message, anything else falsy fails with a default message. `params` are the strings after `:`;
`ctx.formData` holds the form data, `ctx.inputSchema` the field. Use `{ validate, message?, async? }` for a default
message or to cache an async result. The rules belong to the form: another form on the page does not see them.

```vue
<EditFormInputs :schema="schema" :rules="{
  phone: (v) => /^\+?\d{7,15}$/.test(String(v)) || 'Invalid phone',
  multiple_of: (v, [n]) => Number(v) % Number(n) === 0 || `Not a multiple of ${n}`,
}" />
<!-- schema: { key: 'tel', rules: 'required|phone' }, { key: 'qty', rules: 'multiple_of:5' } -->
```

**Inline function rules** (JS schemas only, not JSON) go straight into a field's `rules` array:
`rules: ['required', (value, ctx) => value >= 18 || 'Must be an adult']` - same answers, `ctx` as above, may be async.
The engine API stays: `engine.registerRule(name, validator, message)` (and the exported `ValidationEngine`) work as before; a
`registerRule` validator may now also answer with a string message.

## Schema contract

The TypeScript types (`AnyInputSchema`, `TBaseFormInputSchema`) are the contract of a field schema, and every key they
declare works at runtime. A spec walks the types with the TypeScript compiler and fails when a key has no runtime owner
(`tests/vitest/unit/schema-contract/contract-ratchet.spec.ts`).

- **Button.** `{ type: 'button', key: 'save', label: 'Save', text: 'Save now' }` draws a button captioned `text` (top level or  `options.text`), else the field's `label`. A click sets the model value to `true` (`update:modelValue`).
- **Choices.** The choices of a select-like field (`select`, `combobox`, `select-search`, `radio`, `checkbox`,
  `checkbox-group`, `button-toggle-group`, `tags`) are `items: [{ value, label }]`. `options: [{ value, label }]` is the same
  list under its other name. `options` as an object holds the settings of the component (`{ searchable: true }`).
- **Keys of the type.** `min`, `max`, `step`, `maxLength`, `rows`, `accept`, `searchable`, ... are written at the top level of
  the field, or inside `options`; both reach the input component as props (inside `options`, snake_case works too:
  `search_url`). When both are present `options` wins. `normalizeFieldSchema(field)` is the one function that does this move;
  `SCHEMA_TYPE_KEYS` lists the keys of each type with the JSON type of their values.
  ```js
  { type: 'number', key: 'qty', min: 0, max: 10, step: 2 }          // the same as { options: { min: 0, max: 10, step: 2 } }
  { type: 'select', key: 'role', options: [{ value: 'a', label: 'Admin' }], searchable: true }
  ```
- **Visibility.** `visible` is a condition on the form data: a boolean, an expression string
  (`"role === 'admin' && age > 18"`, no `eval`, CSP-safe), a rule map (`{ role: 'admin' }`, `{ age: { value: 18, operator: 'greater_than' } }`)
  or a function `(data) => boolean`. `hidden: true` hides a field for good. The older `condition` key works:
  `{ field, operator, value }` or `{ show, hide }`. A hidden field is not validated.
- **Conditions beyond visibility.** `disabled`, `readonly` and `required` take the same forms as `visible` and follow the form
  data while the user types (no `eval`, the same CSP-safe evaluator):
  ```js
  { type: 'text', key: 'vat', disabled: "country !== 'DE'" }
  { type: 'text', key: 'reason', required: { status: 'rejected' } }          // star, aria-required and the `required` rule
  { type: 'text', key: 'note', readonly: data => data.locked === true }
  ```
  `required: true` is a rule as well (it used to be the star alone). A condition reads the form's own data and, for a field
  inside a Section / Tabs / List row, the root form's data too. A string that is not an expression, or a condition that throws,
  counts as false. Conditions on a structure (Section, Tabs, ...) are not evaluated: they apply to the fields of the form.
- `attributes` is `props` (attributes of the native element) under its other name.

### Custom fields and field slots

A host draws any field itself, without a global plugin registration:

```vue
<EditFormInputs v-model="data" :schema="schema" :components="{ 'rating': Rating }">
  <!-- one field by key, or every field of a type; the key wins -->
  <template #field-email="{ field, value, update, errors }">
    <MyEmailBox :model-value="value" :invalid="errors.length > 0" @update:model-value="update" />
  </template>
  <template #field-select="{ field, value, update }"> ... </template>
</EditFormInputs>
```

- **`#field-<key>` and `#field-<type>`** replace the control of the field (the label, the required marker, the description and
  the error text stay around it). The slot gets `{ field, value, update, errors, input, key, id, errorId, required, disabled,
  readonly }`: `field` is the normalized schema of the field, `update(value)` is the same path a typed change takes (model,
  validation, `update:modelValue`), `errors` the messages shown for the field. Validation, `fieldMeta`, `submit()` and
  `clearHidden` work for a field drawn by a slot. A structure (`section`, `tabs`, `list`, ...) can be drawn by a slot too
  (`value` is the form data, `update(data)` replaces it). The slots reach the fields inside Sections, Tabs, Columns, Accordions
  and List rows.
- **`type: 'custom'`** renders `component`: a Vue component, or the name of one in the `components` prop (or registered in the
  app). It gets the contract of a field as props (`modelValue`, `id`, `label`, `placeholder`, `required`, `disabled`, `readonly`,
  `errorMessage`, `errorId`, ...), the schema `props` as props and the schema `events` as listeners, and reports a change with
  `update:modelValue`.
  ```js
  { type: 'custom', key: 'rating', label: 'Rating', component: Rating, props: { max: 5 }, events: { hover: onHover } }
  ```

**Extension points around a field.** Two slots add to a field without drawing it, for a host with its own markup (the core
carries none): `#label-append` (inside the `<label>`, after the required marker) and `#after-field` (after the control, its
description and its error text). They get the same scope as the field slots (`field`, `input`, `value`, `update`, `errors`, ...),
so a host can read its own properties off `input` / `field`. They reach the fields of nested forms like the field slots do.
The host's theme colors for the `color-palette` field come through `provide('efiThemeColorTokens', tokens)`.

### Validating a schema

```js
import { validateSchema } from 'vue-edit-form-inputs'

const { valid, errors } = validateSchema(schema)
// errors: [{ path: '[2].options', code: 'invalid-options', message: '...' }]
```

`validateSchema(schema, { types?, rules? })` is pure TypeScript with no dependencies (usable in a build script or a test). It
reports an unknown `type`, a duplicate `key` (a List row has a key space of its own), a rule that is not a rule, `options` /
`items` of the wrong shape, a condition (`visible`, `disabled`, `readonly`, `required`) that does not parse, a key of a type with
the wrong JSON type (`min: 'abc'`), a `custom` field without a `component`. Keys no type declares are not reported (servers and
plugins add their own). Pass `types` (types a plugin adds) and `rules` (the names of the rules that exist) to also flag unknown
types and unknown rule names.

In development the form checks its schema once and prints the problems with `console.warn` (not the Logger, so it shows whatever
the logging options are); the check knows the types the plugin registry holds and the rules of the form. Nothing is checked or
printed when `NODE_ENV` is `production`.

**`schema.json`** is the JSON Schema (draft 2020-12) of a schema, generated from the same tables as the normalizer and
`validateSchema` (`node scripts/build-schema-json.mjs`, checked for freshness by a spec). A PHP or Python backend validates the
schema it produces against it in CI. Functions (conditions, rules) and Vue components cannot be written in JSON: the file
describes the JSON forms.

## Backend integration

EFI does not assume a backend. Remote options and uploads go through two small contracts, so a REST API of any shape, GraphQL or
S3 all plug in without a wrapper component. (A Laravel app keeps working with no change: `{ data: { data: [...] } }` and
`/api/upload` are still the defaults.)

### Remote options: `optionsSource`

```ts
interface OptionsSource {
  url?: string                       // GET; goes through your httpGet when you installed one, otherwise fetch
  params?: Record<string, any>
  fetch?: (query: string, ctx: { field?: string, params: object, signal: AbortSignal }) => Promise<any>   // instead of url
  extract?: (response: any) => any[] // default: [...], { data: [...] }, { data: { data: [...] } }, { items: [...] }
  value?: string | ((item: any) => any)   // default: item.value, then item.id
  text?: string | ((item: any) => string) // default: item.text, label, name, title
  queryParam?: string                // url mode: name of the typed-query parameter, default 'q'
  debounce?: number                  // ms, default 350
}
```

Set it on a field (`options: { optionsSource }` in the schema, or the `optionsSource` prop), on the form
(`<edit-form-inputs :options="{ optionsSource: { value: 'id', text: 'name' } }">`: mapping keys only) or for the app
(`app.use(EditFormInputsPlugin, { optionsSource: { value: 'id', text: 'name' } })`: mapping keys only). The field wins over the
form, the form over the app. `searchUrl`, `searchParams`, `dataUrls` (dependent selects) and the install option `httpGet` keep
working; `dataUrls` responses use the same mapping.

With `searchable: true` and an explicit `url` / `fetch`, what the user types is sent to the source (debounced, as `q`, or as the
`query` argument of `fetch`), the server does the filtering, and a newer query aborts the stale request (`AbortController`; your
`httpGet(url, params, { signal })` and `fetch(query, { signal })` get the signal). The chosen option stays listed while the list changes.

**REST, any shape**

```ts
// GET /api/people?q=ann -> { "result": { "rows": [{ "id": 7, "full_name": "Ann" }] } }
{ key: 'owner', type: 'select', searchable: true, options: {
    optionsSource: { url: '/api/people', extract: r => r.result.rows, value: 'id', text: 'full_name' }
} }
```

With your own client (auth, interceptors) install it once:

```ts
app.use(EditFormInputsPlugin, {
  httpGet: (url, params, { signal } = {}) => api.get(url, { params, signal }).then(r => r.data)
})
```

**GraphQL (a fetch function)**

```ts
{ key: 'country', type: 'select', searchable: true, options: { optionsSource: {
    fetch: (query, { signal }) => gql(
      'query($q: String) { countries(search: $q) { code name } }', { q: query }, { signal }
    ),
    extract: r => r.data.countries, value: 'code', text: 'name'
} } }
```

### Uploads: `upload`

```ts
type UploadFn = (
  file: File,
  ctx: { field: string, onProgress: (percent: number) => void, signal: AbortSignal }
) => Promise<{ url: string, [k: string]: unknown } | string>
```

Give it per field (`upload` prop / `options.upload`), per form (`:options="{ upload }"`) or for the app
(`app.use(EditFormInputsPlugin, { upload })`); the field wins. The `image` field (`mode: 'upload'` or `'both'`) and the `file`
field with `mode: 'upload'` (default `'raw'`: the `File` in the model, as before) call it when a file is chosen, show a native
`<progress>` and a Cancel button, and put the returned `url` in the model (a list of urls for a multiple `file`). Cancel, a newer
file and unmounting abort `signal`.

**Without `upload`** the default is the old endpoint: a multipart POST of the file (field `file`, plus `uploadData`) to
`uploadUrl` (default `/api/upload`), reading `url`, `path` or `data.url` from the JSON answer. It also takes `uploadHeaders`
(an object, or a function returning one) and, when you install it, your POST client:

```ts
app.use(EditFormInputsPlugin, {
  uploadUrl: '/files',
  uploadHeaders: () => ({ Authorization: `Bearer ${token()}` }),
  httpPost: (url, body, { headers, signal, onProgress }) =>
    api.post(url, body, { headers, signal, onUploadProgress: e => onProgress(e.loaded / e.total * 100) }).then(r => r.data)
})
```

`httpPost` is also what `useHttp().post` uses.

**S3 presigned URL**

```ts
const upload: UploadFn = async (file, { onProgress, signal }) => {
  const { uploadUrl, publicUrl } = await api.post('/api/sign-upload', { name: file.name, type: file.type }, { signal }).then(r => r.data)

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()

    xhr.open('PUT', uploadUrl)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total * 100)
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error('Upload failed')))
    xhr.onerror = () => reject(new Error('Upload failed'))
    signal.addEventListener('abort', () => xhr.abort())
    xhr.onabort = () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))
    xhr.send(file)
  })

  return { url: publicUrl }
}

app.use(EditFormInputsPlugin, { upload })
```

## Migration from edit-form-inputs

The component is a drop-in replacement: change the import, keep the schema and the props.

```typescript
// Before
import EditFormInputs from '@/components/edit-form-inputs/Index.vue'

// After
import { EditFormInputs } from 'vue-edit-form-inputs'
```

See [docs/MIGRATION.md](docs/MIGRATION.md) for the details.

## Testing

```bash
npm test          # the Vue 3 unit suite (tests/vitest/vitest.config.vue3.ts)
npm run verify    # lint, types, the unit suite, the build, the tarball check
```

Details: [docs/DOCS.md](docs/DOCS.md).

### Testing hooks

Every field's wrapper element (`.form-input-wrapper`, for structures too) carries `data-field-key="<field key>"`. It is the supported selector for e2e tests and host CSS: `[data-field-key="email"] input`. The internal attributes of a field are not part of the contract.

## Demo

A small demo app (`examples/playground/`) shows the library with no backend and no network: a kitchen sink with one field per
input type of the registry, live validation (`between`, `required_if`, a per-form rule, a simulated 422 applied with
`setErrors` in the Laravel, JSON:API and RFC 7807 shapes, form-level errors), structures (List, Tabs, Section, Columns, nested
data, conditions), the form state API (`validate` / `submit` / `reset`, `busy` / `disabled` / `readonly`, live `fieldMeta`),
remote data (`optionsSource` and `upload` against a fake async API, with progress and cancel), theming (dark mode, RTL, token
overrides) and an adapter switch (native, or bootstrap-vue-next loaded on demand).

```bash
npm run dev          # Vite dev server at http://localhost:6006 (host 0.0.0.0), from the current source
npm run build:demo   # a static copy in dist-demo/ (base './': it works under any path)
docker compose -f compose.demo.yaml up --build   # the same copy behind nginx at http://localhost:8080 (DEMO_PORT=... to change)
```

The source is in `examples/playground/` (`App.vue`, `pages/`). The schemas of the pages are in `schemas.ts`, and a spec runs
`validateSchema` on each (`tests/vitest/unit/playground/demo-schemas.spec.ts`), so an invalid demo schema cannot ship.
`compose.demo.yaml` builds inside the image (`npm ci`, then `npm run build:demo`) and writes nothing into the tree.

## Project Structure

```
src/
├── adapters/          # UI adapter packs (native, bootstrap-vue-next, vuetify3, tailwind) and their lazy loading
├── builders/          # InputBuilder, SchemaBuilder, EditFormInputsBuilder (fluent API)
├── components/        # EditFormInputs, inputs/ (field types), structure/ (List, Tabs, Section, ...)
├── composables/       # useEditFormInputs, useUIAdapter, useBaseInput, useMultiLang, ...
├── core/              # SchemaParser, FormStore, InputFactory, ValidationEngine, rule parser
├── entries/           # Public entry points of the adapter packs (vue-edit-form-inputs/adapters/*)
├── i18n/              # The built-in message catalogue, one file per locale (messages/)
├── schema/            # Schema contract, validateSchema, conditions, JSON Schema
├── shims/             # Type shims
├── styles/            # the one SCSS system: efi.scss (entry), _tokens.scss and the shell partials
├── types/             # TypeScript types and interfaces
└── utils/             # Pure helpers: form engine (form/), shell classes, list actions, data format converter, option and upload helpers
```

## License

MIT
