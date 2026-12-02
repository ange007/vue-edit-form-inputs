# Releasing vue-edit-form-inputs to the public npm registry

The package is published to **npmjs.org** as the unscoped, public, MIT-licensed
`vue-edit-form-inputs`. Anyone installs it with `npm install vue-edit-form-inputs`: no scope, no
token, no `.npmrc`. The owner publishes the first version by hand; after that the tag-triggered
`release` workflow publishes through npm Trusted Publishing (OIDC) — no token is stored anywhere.

vue-block-builder declares it as a peer dependency (`^0.4.0`), imports its root entry and its types;
release this package FIRST.

## What the package is

| Subpath | What it is |
|---|---|
| `vue-edit-form-inputs` | the root: `EditFormInputs`, the inputs and structure components, the plugin (`default`, `install`), `InputBuilder` and the other builders, the core classes, the composables, `registerAdapterPack` - every field rendered with plain HTML (the default `native` adapter) |
| `vue-edit-form-inputs/adapters/{bootstrap-vue3,vuetify3,tailwind,native}` | one UI framework's field components each - imported once by the host that uses it (side effect: it registers them) |
| `vue-edit-form-inputs/auto` | the browser auto-install (`Vue.use` on a global `Vue`); the only entry besides the adapters and the CSS with a side effect |
| `vue-edit-form-inputs/style.css` | the library's CSS (a host imports it once) |

One Vue 3 build (`dist/`, `vite.config.lib.ts`): ES modules `.mjs`, CommonJS `.cjs`, and per entry
`.d.mts` / `.d.cts` declarations (plus `.d.ts` for the legacy `types` field), so `import` and
`require` each resolve types the way TypeScript's `node16` rules read them. The Vue 2.7 line was
removed; its last state is the `vue2-last` git tag.

Peers: `vue ^3.3.0` (required); `bootstrap-vue-next`, `bootstrap`, `vuetify` optional, needed only by
the adapter entry a host imports. No runtime dependency.
`sideEffects` is the CSS, the adapter entries and `auto` only, so a bundler drops the rest when a host
imports one name (`parseRules`: ~1 KB gzip over a bare Vue app, the tree-shaking budget `smoke:consumer` enforces).
The heavy field types (`select` combobox, `color-palette`, `gradient`, `map`, `image`, `code`, `editor`,
`rich-text`, `date-range`) and structures (`List`, `CompactList`, `MultiLangSection`, `Accordion`, `Tabs`) are chunks
of their own, loaded when a form first draws one: a form at start costs ~71 KB gzip over a bare Vue app (was ~91 KB
with everything in one chunk), ~103 KB with every lazy chunk loaded; `smoke:consumer` budgets both.

## One-time setup (the owner)

1. An npm account with publish rights for the name `vue-edit-form-inputs`, 2FA enabled.
2. **First publish by hand** (it creates the package on npm), from a clean `main` at the release commit:

   ```bash
   git status                      # clean
   npm ci
   npm login
   npm publish --access public     # prepublishOnly runs npm run verify first; add --otp=<code> with 2FA
   ```

3. **Trusted Publishing** (once the package exists): npmjs.com → the package → Settings → Trusted
   publishing → GitHub Actions: repository `ange007/vue-edit-form-inputs`, workflow `release.yml`.
   From then on the `release` workflow publishes with a short-lived OIDC credential and provenance
   (verified build badge); no `NPM_TOKEN` secret exists. Optionally set the package to "require 2FA
   and disallow tokens" afterwards.
4. `package.json` `repository`, `homepage` and `bugs` point at the public GitHub repository.

## Release procedure

1. `main` is green: `npm run verify` (lint, types, the Vue 3 suite, the build and the declarations,
   the tarball check) and `npm run smoke:consumer` (the tarball in a fresh Vite Vue 3 strict-TS
   project: ESM and CJS import, declarations, a native render in jsdom, the bundle budgets) - on the
   rig in a test slot, or the `ci` workflow on GitHub, which runs both. Also:

   ```bash
   npx publint                                   # must say "All good!"
   npx @arethetypeswrong/cli --pack . --profile node16 --exclude-entrypoints style.css
   npm pack --dry-run                            # look at the file list: dist/, README, LICENSE, CHANGELOG only
   ```

2. Pick the version (SemVer; 0.x: a minor bump may break - vue-block-builder's peer range is
   `^0.4.0`, so a 0.5.0 needs a builder release too). Move the changes under
   `## [x.y.z] - YYYY-MM-DD` in CHANGELOG.md, set `"version"` in package.json, run
   `npm install --package-lock-only` (the `prebuild` script writes `src/version.ts` from it), commit
   `release: x.y.z`.
3. Tag and push: `git tag vx.y.z && git push origin main vx.y.z`. The `release` workflow checks that
   the tag matches package.json, skips publishing when that version is already on npm (the first one,
   published by hand), otherwise runs `npm publish --access public` (`prepublishOnly` runs
   `npm run verify`; Trusted Publishing adds provenance), and creates the GitHub Release with that
   version's CHANGELOG section as notes.

   `--access public` is required for the first publish of a scoped name and harmless for this
   unscoped one; keep it so a later rename to a scope cannot publish privately by accident.
4. After it is live: `npm view vue-edit-form-inputs version`, then in a throw-away Vite Vue 3 app
   `npm install vue-edit-form-inputs`, import `vue-edit-form-inputs/style.css` and render the Quick
   Start form (README). A wrong `exports` entry is found by the first host that imports it, so do
   this once per release.
5. Then vue-block-builder (its docs/release.md), then each application: bump the dependency range if
   needed (`"vue-edit-form-inputs": "^x.y.z"`), `npm install`, build, run its form and page-builder
   e2e specs. The applications that used the GitHub Packages alias
   (`"vue-edit-form-inputs": "npm:@<owner>/vue-edit-form-inputs@..."`) replace it with the plain
   range and delete the `@<owner>:registry` / `_authToken` lines from their `.npmrc`.

## Deprecating or fixing a bad release

`npm deprecate vue-edit-form-inputs@x.y.z "reason, use x.y.z+1"`. Unpublishing is allowed only within
72 hours and only when nothing depends on it; prefer a patch release.
