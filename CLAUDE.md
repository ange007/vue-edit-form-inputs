# vue-edit-form-inputs (EFI) — agent orientation

`README.md` documents the public API, `CONTRIBUTING.md` the workflow. This file adds the constraints an agent
must respect when changing the library. Host-specific notes (which applications consume it and how to verify
there) live in `CLAUDE.local.md`, which is not part of the repository.

## Constraints to respect

- **Every schema-driven form of a host renders through EFI**, so a change here can break every form of an
  application. `npm run verify` and `npm run smoke:consumer` are the minimum; when a host application is
  available, build it against the change too — a template-compiler gap once passed all package tests and only
  surfaced in a real app build.
- **The supported line is Vue 3.5 + bootstrap-vue-next 1.2** (the devDependencies; the peers are `^3.3` and
  `^1.2.0`). The package is Vue 3 only: the Vue 2.7 + BootstrapVue 2 line ended at the `vue2-last` git tag.
- **Schemas usually come from a server.** A feature is only useful end-to-end if the host's schema builder can
  express it.
- **Top-level schema keys are whitelisted.** Props that aren't in the universal top-level key set silently never
  reach the input component — that is how `clearable` / `multiple` on a select once got dropped, which made EFI
  render a native `<select>` instead of the combobox. If a new prop "does nothing", suspect this first.
- **Choice-like inputs keep their options in `items`**, not in `value` (`value` is the filled/default value).
  Mixing them up breaks authoring silently.
- **`locale` must be passed in.** EFI defaults to `en`; host wrappers pass the app locale. A form rendering
  untranslated labels usually means a wrapper stopped forwarding `:locale`.
- **Conditional visibility** uses the `conditionEval` operators: `equals`, `not_equals`, `contains`,
  `not_contains`, `greater_than`, `less_than`, `empty`, `not_empty`.
- **Validation entry point:** hosts call the form-state API on the instance (template ref): `submit()`
  (validate, then the `submit` event with the data), `reset(record)`, `setErrors(error)`, with `:busy` while
  saving (README "Form state API"). There is no `doValidate()`.
- **No `require()`** in browser code; ESM only.
- **SSR-safety:** hosts render server-side — no `document`/`window` access at module-load time.
- **Bundle budgets:** heavy field types and structures load lazily (`src/components/inputComponents.ts`);
  `npm run smoke:consumer` fails when the start-up or total size grows past its budget.

## Code conventions (owner's rule — follow it in every change)

- **Options API is the base.** Components are `<script lang="ts">` + `defineComponent({ props, emits,
  inject, provide, data, computed, watch, methods })`. Never `<script setup>` (ESLint
  `vue/component-api-style` rejects it).
- **`setup()` is only a bridge to composables:** call `use*` functions, return what they expose. No logic,
  handlers or derived values in `setup()` — those are `computed` / `methods` / `watch`.
- **A composable (`use*`) only if** it is used by 2+ components **or** it is a self-contained piece with its
  own state and watchers big enough to bloat a component (~100+ lines). Otherwise keep it in the component.
  Pure functions without reactivity go to `src/utils/` as plain functions.
- **Comments only for the non-obvious *why*.** No restating code, no history, no task ids.
- Formatting is Prettier's (`npm run format`); `npm run verify` must pass. Details: CONTRIBUTING.md.
