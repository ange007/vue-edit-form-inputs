# vue-edit-form-inputs (EFI) — agent orientation

`README.md` documents the public API. This file adds what the README
deliberately omits: **who consumes this library in practice and what that
constrains.**

## Consumer reality

Two independent apps alias straight into this **source** tree (no build/publish
step): `../../kontrl` and `../../vicus`. EFI is the renderer for *every*
schema-driven form in both — the schema itself is produced server-side by
`php-foundation`'s `InputsBuilder`, and wrapped by `@foundation/app-widgets`
(`universal-table` → `modal-edit-form` / `side-edit-form`).

So a change here can break every CRUD screen in two products.

**Verification is non-negotiable and is NOT just this repo's tests:**

```bash
cd ../../kontrl && ddev exec 'npm run build'   # then run its e2e CRUD specs
cd ../../vicus  && ddev exec 'npm run build'
```

A Vue2/Vue3 template-compiler gap once passed all package tests and only
surfaced in the real app build.

## Constraints to respect

- **Vue 2.7 is the binding constraint.** Both apps are Vue 2.7 + BootstrapVue;
  the Vue 3 support matters for the library's own test matrix, not for the
  consumers. Anything Vue-3-only must stay behind the adapter layer.
- **The apps drive EFI through a PHP-described schema.** Adding a feature is
  only useful end-to-end if `InputsBuilder` can express it. Check both sides.
- **Top-level schema keys are whitelisted.** Props that aren't in the universal
  top-level key set silently never reach the input component — that's how
  `clearable` / `multiple` on a select once got dropped, which made EFI render a
  native `<select>` instead of the combobox. If a new prop "does nothing",
  suspect this first.
- **Choice-like inputs keep their options in `params.items`**, not in `value`
  (`value` is the filled/default value). Mixing these up breaks authoring
  silently.
- **`locale` must be passed in.** EFI defaults to `en`; the wrapper components
  pass the app locale. A form rendering untranslated labels usually means a
  wrapper stopped forwarding `:locale`.
- **Conditional visibility** uses `conditionEval` operators: `equals`,
  `not_equals`, `contains`, `not_contains`, `greater_than`, `less_than`,
  `empty`, `not_empty`. Server-side schemas use `setVisible([...])` with those.
- **Validation entry point:** the wrappers submit through the form's own
  vee-validate path (a hidden submit button), **not** by calling a method on the
  EFI instance — there is no `doValidate()` on the component (the real composable
  method is `validateInputs`). A modal "OK" that calls a non-existent method
  fails silently; that bug shipped once.
- **No `require()`** in browser code; ESM only.
- **SSR-safety:** kontrl renders server-side — no `document`/`window` access at
  module-load time.
