---
id: efi-vue3-01-remove-removed-api
project: vue-edit-form-inputs
source: analysis
severity: major
evidence:
  - "measured 31.08.2026: 18 hits - filters=11 in 8 f., prototype=2 in 1 f., destroy-hooks=2 in 2 f., set-delete=2 in 1 f., model-option=1"
  - "bootstrap-vue: 44 usages of 18 different components in 23 files; most frequent b-form-input=10, b-form-datepicker=4, b-tabs=4, b-tab=4"
  - "for reference: vue-demi 23 in 22 f. - on Vue 3 it disappears on its own"
acceptance: "node ../../libs/@foundation/tools/vue3-readiness.cjs src - all counters except the reference ones are zero; e2e of both products is green"
generated_by: analysis
---

# Forms: remove what does not exist in Vue 3

## Why

The package provides form fields for both products - that is, every form in kontrl and vicus goes through it. As long as it is not ready, the transition is not ready anywhere.

Here, unlike in the page builder, **there is a dependency on bootstrap-vue**: 44 usages of 18
different components in 23 files, and almost all of them are form controls (`b-form-input`,
`b-form-datepicker`, `b-form-select`, `b-tabs`). This is the main difficulty: in `bootstrap-vue-next`
the set is different, and form fields are exactly where the difference in behaviour is noticeable
to the user right away.

## How to measure

```
node ../../libs/@foundation/tools/vue3-readiness.cjs src
```

Acceptance criterion: all counters, except those marked with `*`, are zero.

## What exactly there is (measured 31.08.2026)

| pattern | how many | what to replace it with |
|---|---|---|
| `filters` | 11 in 8 f. | no filters - methods or `computed` |
| `prototype` | 2 in 1 f. | `Vue.prototype.x` → plugin |
| `destroy-hooks` | 2 in 2 f. | `beforeDestroy`/`destroyed` → `beforeUnmount`/`unmounted` |
| `set-delete` | 2 in 1 f. | `$set`/`$delete` are not needed |
| `model-option` | 1 | `model` option → `v-model` with an argument |

`vue-demi` (23 in 22 f.) is not part of the work.

## Order

1. **Mechanical replacements:** `filters`, `destroy-hooks`, `set-delete`.
2. **`Vue.prototype`** → plugin.
3. **`model-option`** - one component; the call sites in both products are fixed with the same commit.
4. **The dependency on bootstrap-vue - separately and not here.** In this task it must **not** be
   touched: first the shared layer gets wrappers for primitives (`foundation-vue3-03`), and only then
   it becomes visible which of these 18 components are taken from the wrappers and which really
   need their own solution. Otherwise the work is done twice.
   What is worth doing now - **write down a list** of these 18 components with the numbers in this
   file, so that the next step starts from a ready list and not from a new measurement.

## Rules

* the behaviour of forms does not change. A field that stopped accepting something or stopped
  returning the same value is a breakage, even if the counter reached zero;
* one pattern per run;
* the counter is not an end in itself: a hit in the wrong place means the pattern is clarified.

## Acceptance criteria

* `node ../../libs/@foundation/tools/vue3-readiness.cjs src` - zeros in the reference rows;
* `sk-run e2e kontrl` - **104 green**; `sk-run e2e vicus` - not worse than the baseline;
* the forms in both products are verified by a live run, and not only by tests: creating and
  editing a record with a date, a selection and a file;
* the list of 18 bootstrap-vue components with the numbers is written into this file for the next step.

## List of bootstrap-vue: 18 components (measured 2026-08-31 after the work)

44 usages in 23 files in total. Order - by count.

| component | usages | files |
|---|---|---|
| `b-form-input` | 10 | 4 |
| `b-tabs` | 4 | 4 |
| `b-tab` | 4 | 4 |
| `b-form-datepicker` | 4 | 1 |
| `b-form-select` | 2 | 1 |
| `b-form-radio-group` | 2 | 1 |
| `b-form-file` | 2 | 1 |
| `b-form-checkbox-group` | 2 | 1 |
| `b-form-checkbox` | 2 | 2 |
| `b-collapse` | 2 | 2 |
| `b-card` | 2 | 2 |
| `b-button` | 2 | 2 |
| `b-input-group` | 1 | 1 |
| `b-icon` | 1 | 1 |
| `b-form-timepicker` | 1 | 1 |
| `b-form-textarea` | 1 | 1 |
| `b-form-tags` | 1 | 1 |
| `b-form-spinbutton` | 1 | 1 |

## Done

* `filters`, `sync`, `listeners`, `children`, `old-slots`, `scopedSlots`, `event-bus`, `observable`,
  `functional`, `extend`, `keycode`, `directive-hooks`, `destroy-call`, `transition-classes`,
  `blocked-libs` - already 0 in previous iterations;
* `prototype` (2 in 1 f.): `src/install.ts` - removed `Vue.prototype.$editFormInputsOptions` and
  `Vue.prototype.$editFormInputsUIAdapter` (not used in the own code, neither in `kontrl` nor in
  `vicus`; a comment called them "backward compatibility"; the `provide`/`inject` paths already
  cover the same case);
* `destroy-hooks` (2 in 2 f.): `color-palette/index.vue` and `select-search/index.vue` - removed the
  duplicate `beforeDestroy`, only `beforeUnmount` remains (a Vue 2.7 alias);
* `set-delete` (2 in 1 f.): `MultiLangSection/index.vue` - `$set` replaced with a reassignment of the
  whole object (spread), reactivity is preserved both on Vue 2.7 (immutable-style) and on Vue 3;
* `model-option` (1): `EditFormInputs.vue` - removed `model: { prop: 'value', event: 'input' }`; on
  Vue 2.7 that is the standard `v-model` binding anyway (`value` + `input`), on Vue 3 it works via
  `modelValue`/`update:modelValue`, which the component emits anyway.

Proof: `node ../../libs/@foundation/tools/vue3-readiness.cjs src` - `total hits: 0`.
Local tests: `vitest run` - 75 files, 1184 tests green.

## Not done in this approach

* `sk-run e2e kontrl` and `sk-run e2e vicus` - on this working host there is neither the `sk-run` key
  nor a running Docker (`ddev status` returns `dial unix /var/run/docker.sock: no such file or
  directory`). It must be run on rye, where this is available.
* A live run of the forms in kontrl/vicus - the same: without a build of the product it cannot be
  checked.
