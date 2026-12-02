# UI adapters

An adapter decides how a field is drawn for one UI framework. There are four: `native` (plain HTML, the default),
`bootstrap3` (bootstrap-vue-next), `vuetify3` and `tailwind`. There are two layers, and they do different jobs.

## 1. Field components: adapter packs

Each input has a framework-neutral component (`src/components/inputs/<type>/index.vue`) that renders the field's own
native markup, plus optional per-framework components next to it (`inputs/<type>/adapters/<framework>.vue`; structures
use `structure/<Name>/adapters/...`).

- **Registration.** `src/entries/adapters/<name>.ts` is the public entry (`vue-edit-form-inputs/adapters/<name>`). It
  calls `registerAdapterPack({ key, components })` from `src/adapters/components.ts`; `components` maps a part
  (`text`, `select`, `checkbox-group`, `structure/Tabs`, ...) to its component. The package root never imports a
  framework component, so a host without Vuetify installed still builds. A host imports the entry of the framework it uses, once.
- **Lazy loading.** Every component in a pack is wrapped with `lazy(() => import(...))` from `lazyAdapter.ts`, so it is
  loaded when a field first renders with it. `lazyAdapter` also drops the adapter-only attrs (`options`, `adapter`,
  `field-key`, ...) that a component does not declare, so they never reach the framework control as HTML attributes.
- **Resolution.** A field calls `resolveAdapterComponent(part, adapterName, fallback)`. Any adapter name is mapped to a
  key by `toAdapterKey` (`bootstrap-vue`, `bootstrap-vue-next`, `bootstrap3`, ... all mean `bootstrap3`). If the key is
  `native`, or the pack or that part is not registered, the field renders its native component/markup; for a missing pack the
  console warns once and names the entry to import. Registering a pack later re-resolves the fields already mounted.

## 2. Shell classes

Core (non-adapter) templates carry EFI's own `efi-*` classes (see `src/styles/README.md`). With a Bootstrap adapter,
`useShellClasses()` (`src/composables/useShellClasses.ts`) returns `sc()`, which adds the Bootstrap twin classes
(`BOOTSTRAP_CLASS_MAP` in `src/utils/shellClasses.ts`) next to the `efi-*` ones; every other adapter gets `efi-*` only.

## UI adapter objects

`createAdapter(name)` in `src/adapters/index.ts` returns a `UIAdapter` (`base/UIAdapter.ts`: component names and the
form-group wrapper) for a name; unknown names give `native`. The objects live in `base/native.ts` and `vue3/`
(`bootstrap-vue3.ts`, `bootstrap-vue3-shim.ts`, `vuetify3.ts`, `tailwind3.ts`). Each entry also exports its object as `adapter`.

## Adding an adapter

1. Add `inputs/<type>/adapters/<framework>.vue` (and `structure/<Name>/adapters/...`) for the fields that need framework markup; the rest fall back to native.
2. Add `src/entries/adapters/<name>.ts` that calls `registerAdapterPack` with `lazy()` imports, and an `AdapterKey` / `toAdapterKey` / `ADAPTER_ENTRIES` entry in `components.ts`.
3. Add its `UIAdapter` object under `vue3/` and register the name in `src/adapters/index.ts`.
4. Expose the entry in `package.json` `exports` and in the build entries of `vite.config.lib.ts`.
5. Cover it with a spec under `tests/vitest/unit/adapters/` (see `adapter-packs.spec.ts`).
