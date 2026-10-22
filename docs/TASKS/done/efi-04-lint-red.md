---
id: efi-04-lint-red
project: components/vue-edit-form-inputs
source: measurement
severity: minor
evidence:
  - "sk-run npm vue-edit-form-inputs lint (2026-09-06): 1545 problems (26 errors, 1519 warnings), ---EXIT:1---"
  - "19 of the 26 errors are fixable by `eslint --fix`: arrow-parens, semi, comma-dangle"
  - "both suites are green the same day: vue3 80 files / 1243 tests, vue2 596 passed / 6 skipped"
acceptance: "sk-run npm vue-edit-form-inputs lint -> ---EXIT:0---, with both suites unchanged (vue3 1243 passed, vue2 596 passed)"
generated_by: measurement
---

# `npm run lint` is red on style, while both suites are green

Measured on 2026-09-06, the first day this package could be run on the rig at all — it had no `node_modules`
here and no way to install them.

```
✖ 1545 problems (26 errors, 1519 warnings)
  19 errors and 2 warnings potentially fixable with the `--fix` option
```

The suites, the same day and through the same runner:

```
sk-run npm vue-edit-form-inputs test        -> 80 files, 1243 tests passed, ---EXIT:0---
sk-run npm vue-edit-form-inputs test:vue2   -> 596 passed, 6 skipped,      ---EXIT:0---
sk-run npm vue-edit-form-inputs build       -> ---EXIT:0---
```

## Boundary

Formatting only. The 1519 warnings are `no-explicit-any` and `require-default-prop`; those are typing and API
decisions, and putting them in the same change would bury the part that can be reviewed at a glance.

## Done - 2026-09-08

`eslint --fix` took the mechanical part (27 errors -> 7). The seven that remained were all the same thing:
`@ts-nocheck` in the bootstrap-vue **v2** adapters, flagged by `@typescript-eslint/ban-ts-comment`.

Those directives are not laziness, and each file says why above its own: `vue-tsc`'s `GlobalComponents`
augmentation is program-wide, so once bootstrap-vue-next's types load through the sibling v3 adapter, the bare
`<b-form-*>` tags in the v2 files get retyped against incompatible v3 prop shapes. Removing the directive
breaks `npm run build:types` and changes nothing at runtime. So the rule is switched off for exactly those
seven files, in `.eslintrc.js`, with that reason written next to it - and it stays enforced across the rest of
`src`.

```
npm vue-edit-form-inputs lint      -> 1519 problems (0 errors, 1519 warnings)   ---EXIT:0---
npm vue-edit-form-inputs test      -> 81 passed (81) | 1249 passed (1249)       ---EXIT:0---
npm vue-edit-form-inputs test:vue2 -> 32 passed (32) | 602 passed, 6 skipped    ---EXIT:0---
```

Two notes on the numbers. The Vue 3 suite is **1249** tests today, not the 1243 this task recorded on
2026-09-06 - it grew through other work in between, and nothing here removed a test. The 1519 warnings are
untouched on purpose: they are `@typescript-eslint/no-explicit-any` and `vue/require-default-prop`, which the
task's own boundary excludes as design work rather than formatting, and `eslint` does not fail on warnings.
