# Styles

## One SCSS system

`efi.scss` is the only entry. `src/components/EditFormInputs.vue` loads it once (`<style src lang="scss">`, unscoped), and the
library build (`vite.config.lib.ts`, `cssCodeSplit: false`) emits everything as a single `dist/style.css`. Partials, in cascade
order (where two rules tie on specificity the later one wins):

| Partial | Holds |
| --- | --- |
| `_tokens.scss` | the `--efi-*` token reference table (comment) and the dark palette as one SCSS map |
| `_base.scss` | box-sizing, labels, feedback, help, spacing / flex utilities, spinner, focus ring, RTL mirror |
| `_alerts-cards.scss` | `efi-alert*`, `efi-card*` |
| `_controls.scss` | `efi-control` (+ disabled / readonly / invalid), input groups, the select chevron, `.efi-language-selector` |
| `_checks.scss` | check, radio, switch |
| `_buttons.scss` | `efi-btn*`, outline variants, button groups |
| `_lang-switch.scss` | the per-field language switch and its header row, language tabs and caption |
| `_mixins.scss` | `twin($efi, $twin, $state)`: `:where(.efi-x):not(.<Bootstrap twin>)` |

Values are CSS custom properties, not Sass variables: every rule reads a token with the classic Bootstrap-like value as its
fallback (`var(--efi-color-border, #ced4da)`), so a host themes at runtime with plain CSS and no SCSS build.

- **Dark palette.** The `$dark-palette` map in `_tokens.scss` generates three blocks: the dark switches (`[data-theme="dark"]`,
  `[data-bs-theme="dark"]`, `.v-theme--dark`, `.dark`; with `color-scheme: dark`), the same palette under
  `@media (prefers-color-scheme: dark) { .efi-auto-dark }`, and the nested-light reset (`initial` for every token under a light
  element inside a dark ancestor). Add a token to the map and all three follow.
- **Specificity.** Text-level rules sit in `:where()` (zero specificity, so a host's own classes win). The families a CSS
  framework resets at element level (controls, buttons, checkboxes) use `twin(...)`: one class of specificity to beat a reset,
  but they step aside where a Bootstrap class is present. All directions are logical properties, so `dir="rtl"` mirrors the form.
- **Native adapters** (text, number, select, textarea) render `efi-control` (through `useShellClasses().sc`), so they take their
  look from `_controls.scss`; a control joined to a language selector or a reveal button sits in an
  `efi-input-group efi-input-group--joined` row.

- **Adapter tokens.** `.efi-adapter-bootstrap3` / `.efi-adapter-vuetify3` (end of `_tokens.scss`, from the `$bootstrap-map` / `$vuetify-map` Sass maps) declare `--efi-host-color-*` defaults from `--bs-*` / `--v-theme-*`, never `--efi-color-*`. Read a mapped colour token in `.scss` with `token(color-x, <literal>)` (`_mixins.scss`) and in a `.vue` style block as `var(--efi-color-x, var(--efi-host-color-x, <literal>))`: a host `--efi-color-*` on `:root` wins, then the framework default, then the literal.

## Theming from a host app

Override tokens in your own CSS, on `:root` or on any ancestor of the form:

```css
:root {
  --efi-color-primary: #7c3aed;
  --efi-radius: 0.5rem;
}

.my-dark-card {
  --efi-color-surface: #1f2937;
  --efi-color-text: #f9fafb;
  --efi-color-border: #374151;
}
```

Import the stylesheet once: `import 'vue-edit-form-inputs/style.css'`. The `.scss` sources are not in the npm tarball (only
`dist/` ships), so a host themes through tokens, not SCSS variables.

`src/components/TestForm.vue` (the dev harness) keeps its own button-group styles in its `<style>` block.
