# Changelog

All notable changes to `vue-edit-form-inputs` are documented here. Format follows [Keep a Changelog](https://keepachangelog.com); versions follow [SemVer](https://semver.org).

## [Unreleased] — 0.3.0 (in progress)

### Fixed
- **Build broken in 0.2.x** — `vite.config.lib.ts` did not declare `formats: ['es', 'cjs']`, so `dist/vue-edit-form-inputs.cjs.js` (referenced from `package.json`) was never produced and `require()` consumers failed. Now both ESM and CJS bundles are emitted.
- `vite-plugin-vue` static-vs-dynamic-import warning for `EditFormInputs.vue` (kept; not blocking).

### Added
- `LICENSE` (MIT) — was missing.
- `package.json`: `"sideEffects": ["**/*.vue", "**/*.css"]` (tree-shaking now safe with .vue + scoped CSS).
- `package.json`: `"style": "dist/style.css"` + `"./style.css"` exports entry.
- `src/version.ts` auto-generated from `package.json` via `prebuild` script — no more hardcoded version drift across `index.ts` / `utils/index.ts`.
- Type alias `InputComponentMap` in `components/inputs/index.ts` to disambiguate from the canonical `InputType` union in `types/input-types.ts`. The legacy `InputType` export there is marked `@deprecated`.
- Canonical `InputType` union extended with `tags`, `rich-text`, `date-time`, `date-range` (matches plugin registrations).
- `items?: TBaseFormInputSchema | TBaseFormInputSchema[]` on `TBaseFormInputSchema` (used by List/array structures).
- `enum?: readonly unknown[]` on `InputMetaAttribute` (already used by Tabs meta).
- `docs/MIGRATION.md` describing every breaking change vs the original `edit-form-inputs` package and earlier 0.2.x releases.
- `examples/playground/` — moved demo entry (`App.vue`, `main.js`).

### Changed
- `package.json` `files`: dropped `src` (was bundling demo files into the npm tarball). Now ships only `dist/`, `README.md`, `LICENSE`, `CHANGELOG.md`.
- `src/index.ts` no longer re-exports the deprecated `InputType` alias from `components/inputs/index.ts` via `export *`; replaced with explicit named exports + `InputComponentMap` type.
- `tsconfig.json`: removed redundant `declarationDir` (collided with CLI `--outDir dist/types`); dropped stale `jest` types entry; removed sourceMap/declarationMap from production type build.
- `EditFormInputs.vue`: dropped unused `getCurrentInstance`, `toRefs`, `onMounted`, `onUnmounted` imports and unused `lodash` import.

### Removed
- `src/index.js` — broken (referenced undefined imports `TestForm`, `DateTimeInput`, `CheckBoxInput`, `createBootstrapVueAdapter`); `vite.config.lib.ts` always used `index.ts`.
- `src/adapters/_legacy/` folder (8 files; not imported anywhere).
- `webpack.config.js`, `vue.config.js`, `jsconfig.json` — dead build configs.
- `src/App.vue`, `src/main.js` — moved to `examples/playground/`.

### Deprecated

- **`src/mixins/`** (entire folder). All five mixins (`adapterMixin`, `baseInputMixin`, `baseStructureMixin`, `multiLangInput`, `StructureComponentMixin`) emit a one-time dev `console.warn` on import. Will be deleted in 0.4.0 once internal consumers (~40 input/structure/adapter components) are migrated to composables (`useUIAdapter`, `useMultiLang`, `useBaseInput`, `useBaseStructure`). Tracked separately because mass migration requires per-file behavior verification.

### Known issues (tracked for follow-up phases)

- Type generation (`build:types`) emits warnings due to pre-existing TS errors in builder/adapter files (`InputBuilder`, `SchemaBuilder`, `bootstrap-vue3`/`vuetify3` adapters). The bundle build is unaffected; consumers without strict types still get usable declarations. Tracked for Phase 2 follow-up.
- Vue 2 unit-test infrastructure does not load `.vue` files (no `vite-plugin-vue2` configured). Pre-existing; tracked separately.

## [0.2.0] — earlier

Initial extracted package.
