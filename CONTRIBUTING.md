# Contributing

## Setup

Development needs Node 22 (20.19 or newer works; `.nvmrc` says 22).

```bash
npm ci
npm run dev       # the demo app at http://localhost:6006 (examples/playground/)
```

## Before a pull request

```bash
npm run format    # Prettier, writes the files
npm run verify    # format:check + lint + typecheck + tests + build + package check
```

`npm run verify` is what CI runs. Run only the specs of what you changed while working
(`npx vitest run --config tests/vitest/vitest.config.vue3.ts <path>`), and `verify` at the end.

## Code conventions

- **Components use the Options API**: `<script lang="ts">` with `defineComponent({ props, emits, inject, provide, data,
  computed, watch, methods, ... })`. No `<script setup>` (ESLint `vue/component-api-style` enforces it).
- **`setup()` is only a bridge to composables**: it calls `use*` functions and returns what they expose. No business
  logic, event handlers or derived values in it; those are `computed` / `methods` / `watch`.
- **A composable (`use*`) only when** it is used by two or more components, **or** it is a self-contained piece with its
  own state and watchers that would bloat a component (roughly 100+ lines: the form-state controller, the uploader,
  validation). Anything else stays in the component.
- **Pure functions** (no reactivity) go to `src/utils/` as plain functions, not composables (the form engine's pure helpers are in `src/utils/form/`).
- **Comments** only explain *why* something non-obvious is done (a framework quirk, an a11y or SSR constraint, a
  contract). Do not restate the code, do not write history ("used to", task ids).
- Formatting is Prettier's (`npm run format`); ESLint checks code quality only.

## Adding things

- **An input type**: a folder `src/components/inputs/<type>/` (`index.vue`, `types.ts`, optional `adapters/`), registered in
  `src/components/inputs/index.ts`, with its type added to the schema contract (`src/schema/contract.ts`) and a spec under `tests/vitest/`.
- **A built-in message** (validation or chrome copy): add the same key to every locale in `src/i18n/messages/` (`en`, `uk`, `de`, `fr`); a spec checks the key sets match.
- **A UI adapter** (or a framework variant of a field): see [src/adapters/README.md](src/adapters/README.md).
- **Styling**: SCSS in `src/styles/` (one entry, `efi.scss`); use the `--efi-*` tokens, see [src/styles/README.md](src/styles/README.md).

Add a line to `CHANGELOG.md` for any change a user would notice.
