---
id: efi-02-english-comments
project: components/vue-edit-form-inputs
source: product
severity: minor
evidence:
  - "measured with node ../../libs/@foundation/tools/cyr-comments.cjs src: 9 files, 36 lines of comments are Cyrillic"
  - "the shared layer (libs/@foundation) is already translated: 0 lines"
acceptance: "node ../../libs/@foundation/tools/cyr-comments.cjs src - zero lines; the own test suite is not worse than the baseline; e2e of both products is not worse"
generated_by: product
---

# Comments in Code - in English

## Why

The package provides form fields for both products, and the language of comments in it must be the same as in the rest of the tree - English. 36 Cyrillic lines are left - the fewest of all trees, so this is the cheapest of the four such tasks.

The shared layer (`libs/@foundation`) is already translated and serves as a model of the tone: a comment answers **why**, and does not restate the code.

## How to measure

```
node ../../libs/@foundation/tools/cyr-comments.cjs src
```

Only **comments** are counted.

## What must not be touched

* test names and messages in assertions;
* user-facing strings and translation files;
* `docs/**` and `*.md`.

## What to do

Translate, dropping the comments that restate the code and keeping the "why". Make them shorter.

## Acceptance criteria

* the counter gives zero for `src`;
* the own test suite is not worse than the current baseline (it is currently **not** green - see
  `efi-01-suite-not-green`; this task must not make it worse);
* `sk-run e2e kontrl` - 105 green; `sk-run e2e vicus` - not worse than the baseline.

## Done

36 lines in 9 files were translated; code restatements were trimmed, the "why" was kept.

* `src/styles/custom-theme.example.scss` (19) - examples in the docblock;
* `src/styles/theme-kontrl.scss` (7) - section and colour names;
* `src/styles/alerts.scss` (2) - block headings;
* `src/composables/useFormI18n.ts` (2) - `t()` output examples in the docblock replaced with English ones;
* `src/components/EditFormInputs.vue` (2) - a comment about the `.efi-required` contrast;
* `src/styles/native-all.scss` (1);
* `src/styles/_variables.scss` (1);
* `src/utils/remoteValidation.ts` (1) - a `message` example in the docblock;
* `src/components/editFormInputsProps.ts` (1) - a JSDoc example.

Proof:
* `node ../../libs/@foundation/tools/cyr-comments.cjs src` - `total: 0 files, 0 comment lines`;
* `npx vitest run` - **75 files, 1184 tests green** (not worse than the baseline from `efi-01-suite-not-green`).

## Not done in this approach

* `sk-run e2e kontrl` and `sk-run e2e vicus` - on this working host there is neither the `sk-run` key
  nor a running Docker. The forms of kontrl/vicus must be checked on rye.
