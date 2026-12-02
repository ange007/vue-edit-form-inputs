/// <reference types="vitest" />
// `npx vitest run` runs the Vue 3 suite, scoped to the shipped `tests/vitest/` tree so it does not
// sweep git-ignored scratch dirs (e.g. `_legacy/`).
export { default } from './tests/vitest/vitest.config.vue3';
