# Migration Guide

## From the original `edit-form-inputs` package to `vue-edit-form-inputs`

`vue-edit-form-inputs` (this package) is a Vue 2.7+/3 rewrite of the original `@base/components/edit-form-inputs` (referred to below as "old"). The two have a similar surface but several intentional architectural differences. The list below covers behavioral gaps; see `docs/PUBLIC_API.md` for the complete export surface.

### Breaking changes

| Area | Old | New | Migration |
|---|---|---|---|
| **Component import** | `import EditFormInputs from '@/components/edit-form-inputs/Index.vue'` | `import { EditFormInputs } from 'vue-edit-form-inputs'` | Update import path. |
| **`LegacyCompatibility` alias** | n/a | Re-export of `EditFormInputs` (was a stop-gap during migration) | Removed in 0.3.0. Use `EditFormInputs` directly. |
| **`onReadValue` prop** | `Function` prop on root | Removed | The prop was never invoked by the old component internally; it was a passthrough. Use the standard `update:modelValue` / `input` events for read-back. |
| **Builder constructor** | `new EditFormInputsBuilder(schemaOrInputs)` | `new EditFormInputsBuilder(options)` then `builder.buildFromSchema(schema)` | Replace constructor args with options object; call `buildFromSchema()` separately. |
| **Builder `parseSchema`** | Public method | Internal only | Use `buildFromSchema()` (returns `IBaseEditFormInput[]`). |
| **Builder `toArray()` / `toObject()`** | Public | Removed | Hold the result of `buildFromSchema()` directly. |
| **Plugin registration** | `useEditFormInputs().registerComponent(component)` | `pluginRegistry.register({ name, type, component, kind, dependencies? })` | Import `pluginRegistry` from `vue-edit-form-inputs/core/PluginRegistry` and call `register()` with the new richer plugin descriptor. See `resources/js/src/components/vue-form-inputs-plugins/index.ts` for examples. |
| **Validation engine** | vee-validate | Standalone `ValidationEngine` | Default rules (required, email, min, max, alpha, alphaNum, pattern, etc.) are pre-registered. For custom rules, call `ValidationEngine.registerRule(name, fn)` or pass functions in the schema's `validation:` array. |
| **Multi-language** | Per-field `multiLangInputMixin` (input opt-in via `multi_lang: true`) | `useMultiLang` composable + dedicated `MultiLangSection` structure | If the schema already uses `multi_lang: true` per field, it still works (data shape `{ field: { en, uk } }`). For section-level multi-lang, wrap inputs in a `MultiLangSection` structure entry. |
| **Mixins (`adapterMixin`, `baseInputMixin`, `baseStructureMixin`, `multiLangInput`, `StructureComponentMixin`)** | Available | **Removed in 0.3.0** | Replace with composables: `useUIAdapter`, `useBaseInput`, `useBaseStructure`, `useMultiLang`. See `docs/ARCHITECTURE.md` for the boundary between public composables (`src/composables/`) and internal helpers (`src/components/internal-composables/`). |
| **`InputType` symbol** | exported once from `inputs/index.ts` | Canonical union exported from `'vue-edit-form-inputs'` (`./types/input-types`); the old runtime registry-key alias remains available as `InputComponentMap` | If you imported `InputType` for runtime registry keys (`keyof typeof INPUT_TYPES`), switch to `InputComponentMap`. The `InputType` exported by the package is now the schema-level union (`'text'|'email'|...|'date-range'`). |
| **Schema field surface** | informal | Backed by `TBaseFormInputSchema` interface | Unknown fields are accepted but not validated. Stick to documented fields where possible. |
| **Flatten mode** | Runtime-mutable per-input | Static per-structure-component (declared in `meta.ts`) | If you previously toggled `isFlatten` on a mounted form, refactor schema instead. |

### Removed in 0.3.0 (this release)

- `src/index.js` (broken; was duplicate of `src/index.ts`)
- `src/adapters/_legacy/` folder
- `webpack.config.js`, `vue.config.js`, `jsconfig.json` (dead build configs)
- Bundled-with-npm: `src/App.vue`, `src/main.js` (moved to `examples/playground/`)
- `LegacyCompatibility` re-export
- `src/mixins/` folder (Phase 4)

### Added in 0.3.0

- Working ESM + CJS dual build (`dist/vue-edit-form-inputs.{es,cjs}.js`)
- `dist/style.css` separate stylesheet (importable via `'vue-edit-form-inputs/style.css'`)
- `LICENSE` (MIT)
- `package.json` `sideEffects` declared
- `src/version.ts` auto-generated from `package.json` (no more hardcoded version drift)
- `InputComponentMap` named type (resolves `InputType` collision)
- `tags`, `rich-text`, `date-time`, `date-range` recognized in canonical `InputType` union (matches plugin registrations in `vue-form-inputs-plugins/`)
- `items` field on `TBaseFormInputSchema` (List/array structures)
- `enum` on `InputMetaAttribute`
- Centralized version sync via `prebuild` script

### Not changed (still works)

- `installVue2()` / default export plugin install
- All input components (`TextInput`, `SelectInput`, etc.)
- All structure components (`Section`, `Tabs`, `Columns`, `List`, `MultiLangSection`, `SwitchSection`)
- `pluginRegistry` API (no signature change)
- `extractSchemaDefaults` helper
- `useEditFormInputs` composable surface
- Multi-adapter rendering (native, bootstrap-vue-2, bootstrap-vue-next, vuetify-2, vuetify-3, tailwind)
