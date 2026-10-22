---
id: efi-01-suite-not-green
project: vue-edit-form-inputs
source: audit
severity: major
evidence:
  - "npx vitest run: 1323 passed, 43 failed, 21 file with errors, 34 errors"
  - "real failures: expected { user: { name } }, got { name } (3 times); empty object instead of { name, age } (2)"
  - "[expressionEval] Failed to evaluate expression: role === Error: Unexpected end of expression (2)"
  - "the rest is the _legacy/edit-form-inputs folder, whose dependencies (vuedraggable, vee-validate, vue-flatpickr-component) are not part of the package"
acceptance: "vitest run is green or every exception is explained in the README"
generated_by: audit
---

# The Biggest Package Has the Noisiest Test Suite

146 thousand lines, 1367 tests - and 43 of them are red. Some of the failures are caused by the current `_legacy`, which stayed inside the package and drags in dependencies the package does not declare. But not all of them: the mismatch in data shape (`{ user: { name } }` versus `{ name }`) looks like a real change of behaviour that was not covered by a test.

## To do

1. Separate: either delete `_legacy`, or take it out of `vitest run`, so that the suite matches what is actually shipped;
2. investigate the three or four real failures - it is either a defect or an outdated test;
3. bring the suite to green and add it to the checks before merging.

**Context:** both applications depend on this package, and 21 files with failing tests mean that nobody will notice a regression in it.
