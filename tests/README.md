# Tests

Vitest (jsdom) tests of vue-edit-form-inputs, all under `tests/vitest/`.

## Layout

- `vitest/unit/` - core, builders, composables, adapters, inputs, theming, a11y, SSR, structure and docs ratchets
- `vitest/integration/vue3/` - whole-form mounts
- `vitest/helpers/` - `mountForm`, `mountInput`, `waitFor`, `vuetify`
- `vitest/setup.vue3.ts` - global setup; `vitest/vitest.config.vue3.ts` - the config

## Running

```bash
npm test             # the whole suite
npx vitest run --config tests/vitest/vitest.config.vue3.ts <path>   # one file
npm run test:watch   # watch mode
npm run verify       # format, lint, types, tests, build, package check
```

For manual checks run the demo: `npm run dev` (`examples/playground`).

See [../docs/DOCS.md](../docs/DOCS.md) for the complete testing documentation.
