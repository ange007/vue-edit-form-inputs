/// <reference types="vitest" />
// Root vitest config: `npx vitest run` uses the Vue 3 test suite by default.
// For the Vue 2 matrix run `npm run test:vue2`.
// This keeps `vitest run` scoped to the shipped `tests/vitest/` tree and
// prevents it from sweeping git-ignored scratch dirs (e.g. `_legacy/`).
export { default } from './tests/vitest/vitest.config.vue3'
