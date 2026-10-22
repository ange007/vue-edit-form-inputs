---
id: efi-03-god-composable
project: vue-edit-form-inputs
source: analysis
severity: major
evidence:
  - "measured with code-health.cjs 01.09.2026: src/composables/useEditFormInputs.ts - 992 lines, of which ONE function takes 881"
  - "src/core/InputFactory.ts - 1030 lines"
  - "src/components/EditFormInputs.vue - the setup() function takes 196 lines"
  - "src/components/TestForm.vue - 1564 lines, of which schemas() takes 772 (demonstration, lower priority)"
acceptance: "code-health.cjs over src: no function over 200 lines; useEditFormInputs is split so that each part has its own responsibility; vitest is green; e2e of both products is not worse"
generated_by: analysis
---

# One Function of 881 Lines

## Why

`src/composables/useEditFormInputs.ts` - **992 lines, and 881 of them are one function**. This is the heart of the package: every form of both products goes through it. The consequences are visible unarmed:

* to change one behaviour you have to read everything - the rest may depend on it;
* two edits in different parts of a form touch the same file and the same block;
* no part can be tested separately, so there are almost no tests for it.

Nearby: `InputFactory.ts` at 1030 lines and `setup()` at 196 lines in `EditFormInputs.vue`.

## How to measure

```
node libs/@foundation/tools/code-health.cjs components/vue-edit-form-inputs/src
BIG_FUNCTION=40 node libs/@foundation/tools/code-health.cjs components/vue-edit-form-inputs/src
```

## What to do

Split **by state and by the questions the code answers**, not by size. Judging by the names inside, at least four different things live there:

1. **schema parsing** - from the schema to the list of fields (and the cache of this parsing);
2. **values and changes** - the form model, `v-model` outward, normalisation;
3. **validation** - rules, messages, the "field is invalid" state;
4. **conditional visibility and dependencies between fields**.

Each part is a separate composition with its own input and output; `useEditFormInputs` stays a thin assembler that puts them together. A sign that the split is correct: **each part can be tested separately**, without mounting the whole form.

Order: first extract what holds no state (schema parsing, normalisation), then what does. After each step - a run.

## Rules

* **behaviour does not change.** Forms are the most user-visible part of both products: a field that stopped accepting values will be noticed faster than any other flaw;
* **the package contract does not change** without need: what kontrl and vicus import stays in place;
* **do not add a layer for the sake of a layer**: four files of 220 lines instead of one of 880 is not a split, if there is no boundary of responsibility between them;
* **one step per run**, tests after each;
* `TestForm.vue` (1564) - a demonstration stand, not a product. Touch it last and only if it gets in the way.

## Acceptance criteria

* `code-health.cjs` over `src`: **no function over 200 lines**;
* each extracted part has **its own test**, which fails if exactly that part is broken;
* `npx vitest run` is green;
* `sk-run e2e kontrl` - 131 green, `sk-run e2e vicus` - 61: the forms pass end to end in both
  products;
* the builds of both products grew by no more than 2%.
