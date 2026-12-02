#!/usr/bin/env node
/**
 * Generate `schema.json` (JSON Schema draft 2020-12 of a form schema) from the TypeScript source
 * of truth: src/schema/jsonSchema.ts builds it from src/schema/contract.ts, the same tables that
 * `normalizeFieldSchema` and `validateSchema` use.
 *
 *   node scripts/build-schema-json.mjs [outFile]     write (default: schema.json in the package root)
 *   node scripts/build-schema-json.mjs --check       fail when the committed schema.json is stale
 *
 * The TypeScript is bundled in memory with esbuild (a dependency of vite), nothing is written but
 * the output file.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const check = args.includes('--check');
const target = resolve(root, args.find(a => !a.startsWith('--')) || 'schema.json');

const bundled = await build({
  entryPoints: [resolve(root, 'src/schema/jsonSchema.ts')],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent'
});
const code = bundled.outputFiles[0].text;
const { buildJsonSchema } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
const json = JSON.stringify(buildJsonSchema(), null, 2) + '\n';

if (check) {
  if (!existsSync(target) || readFileSync(target, 'utf8') !== json) {
    console.error('[schema] ' + target + ' is stale: run `node scripts/build-schema-json.mjs`');
    process.exit(1);
  }

  console.log('[schema] ' + target + ' is up to date');
} else {
  writeFileSync(target, json, 'utf8');
  console.log('[schema] wrote ' + target);
}
