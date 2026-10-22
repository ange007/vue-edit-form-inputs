---
id: efi-05-multilang-badge
project: components/vue-edit-form-inputs
source: owner-report
severity: minor
evidence:
  - "with a form-level switch there is nothing on a field that says whether it follows that switch: the tariff form has `title` and `description` translated and `identifier` not, and all three look identical"
  - "the component already knows: `multiLang` reaches every input adapter (inputs/text/adapters/bootstrap-vue.vue:4) and the form-level mode passes it through inputKeyUtils.ts:78"
  - "today the only sign a field is translatable is its own selector — which is exactly what the form-level mode removes"
acceptance: "a translatable field shows a marker next to its label in both modes (per-field and form-level); a non-translatable field shows nothing; the marker names the language being edited; vitest stays green (80 files / 1243 tests) and the vue2 suite too (596 passed)"
generated_by: owner-report
---

# A translatable field should say so next to its label

Whichever mode the form is in, the label is where a person looks to know what a field is. In the per-field
mode the selector itself is the sign; in the form-level mode that sign disappears, and a form where two of
three text fields follow the switch looks like a form where all three do — or none.

So: a small marker on the label of every input that carries languages, in both modes. It should say which
language is currently being edited, because that is the question the marker is answering — "this field is
translated, and right now you are editing `uk`".

## Boundary

The marker only. Not the language list, not the switch position, not the per-input override — those are
wired by the consumer (`libs/@foundation` → `foundation-ui-14-one-language-switch-per-form`).


## Closed 2026-09-07

`isMultiLangInput()` and `languageOf()` on the composable, and a badge on the label in `EditFormInputs.vue`
that shows the language the field is being edited in. It reads the shape the backend actually sends
(`options.multi_lang`) as well as the camelCase one, and it is per-input aware: a field with its own language
override shows that language, not the form's.

```
sk-run npm vue-edit-form-inputs test       -> 81 files, 1249 tests passed  ---EXIT:0---
sk-run npm vue-edit-form-inputs test:vue2  -> 32 files,  602 tests passed  ---EXIT:0---
sk-run npm vue-edit-form-inputs build      -> ---EXIT:0---
```

Six of those tests are new (`tests/vitest/unit/composables/multiLangBadge.spec.ts`) and cover what the badge
must never do: claim a plain field is translated. In the browser, on kontrl's tariff form:

```
   language selectors: 1 | field badges: 2 | first badge reads: "EN"
```
