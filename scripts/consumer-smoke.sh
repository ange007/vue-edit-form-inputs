#!/bin/sh
# The consumer smoke: the package as a host gets it.
#
# Packs the package (building it first when dist/ is missing), installs the tarball into a scratch
# Vue 3 project with strict TypeScript and NO UI framework (no vuetify, no bootstrap-vue[-next]),
# then: imports the root and every adapter entry in Node (ES modules and CommonJS),
# type-checks a strict-TS file that uses the package's types (skipLibCheck off, so the published
# declarations themselves are checked), renders a form with the native adapter (the default) in
# jsdom, and bundles apps with vite - the way a fresh `npm create vite@latest -- --template vue-ts`
# project would, with the package's stylesheet:
#   - the full app: a root that imported a framework adapter, even lazily, fails here because the
#     framework is not installed (what host apps needed a vite stub for);
#   - an app that imports only `parseRules`: tree-shaking. Its size over a bare Vue app is a
#     BUDGET (the package root has no side effect and no runtime dependency, so the rest of the
#     library must not follow one named import);
#   - the full app's size is two budgets: what it loads at start (the scripts its HTML names: the
#     form a page with only basic fields pays for), and everything it could ever load (the heavy
#     field types and structures are chunks of their own, fetched when a form first draws one).
#
# Needs network access to the npm registry (vue, typescript, vue-tsc, vite, jsdom).
# `npm run smoke:consumer`. Budgets (gzip, bytes): PARSE_RULES_BUDGET, FULL_APP_BUDGET, ALL_CHUNKS_BUDGET.
set -eu

# Budgets: the measured size plus a little headroom. A ratchet: lower them when the package gets smaller.
PARSE_RULES_BUDGET="${PARSE_RULES_BUDGET:-12000}"   # bytes gzip over a bare Vue app (measured ~0.8 KB)
FULL_APP_BUDGET="${FULL_APP_BUDGET:-83000}"         # bytes gzip over a bare Vue app, a form at start (measured ~75 KB)
ALL_CHUNKS_BUDGET="${ALL_CHUNKS_BUDGET:-119500}"      # the same, with every lazy field type and structure loaded (measured ~108 KB)

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SCRATCH="$(mktemp -d)"
trap 'rm -rf "$SCRATCH"' EXIT

cd "$ROOT"
[ -f dist/types/index.d.ts ] && [ -f dist/vue-edit-form-inputs.mjs ] || npm run build
TARBALL="$(npm pack --ignore-scripts --pack-destination "$SCRATCH" | tail -n 1)"
echo "[smoke] packed $TARBALL"

cd "$SCRATCH"
npm init -y >/dev/null
npm pkg set type=module >/dev/null
npm install --no-audit --no-fund --loglevel=error vue@^3.5 typescript@^5.6 vue-tsc@^2.2 vite@^6 @vitejs/plugin-vue@^5 jsdom@^27 "./$TARBALL"
for framework in vuetify bootstrap bootstrap-vue bootstrap-vue-next; do
    [ ! -d "node_modules/$framework" ] || { echo "[smoke] $framework got installed - the scratch project must have no UI framework"; exit 1; }
done

ADAPTERS="bootstrap-vue3 vuetify3 tailwind native"

echo "[smoke] Node, ES modules"
cat > esm.mjs <<'JS'
const adapters = process.argv.slice(2);
{
    const line = '';
    const root = await import(`vue-edit-form-inputs${line}`);
    for (const name of ['EditFormInputs', 'InputBuilder', 'extractSchemaDefaults', 'registerAdapterPack', 'createRemoteRule', 'pluginRegistry', 'version']) {
        if (!(name in root)) throw new Error(`vue-edit-form-inputs${line}: no export ${name}`);
    }
    for (const adapter of adapters) {
        const entry = await import(`vue-edit-form-inputs${line}/adapters/${adapter}`);
        if (!entry.default || !entry.adapter) throw new Error(`${line}/adapters/${adapter}: no pack or adapter`);
        if (adapter !== 'native' && !root.hasAdapterPack(entry.default.key)) throw new Error(`${line}/adapters/${adapter} did not register into the root's registry`);
    }
    console.log(`  vue-edit-form-inputs${line || ''}: ${Object.keys(root).length} exports, version ${root.version}, ${adapters.length} adapter entries registered`);
}
JS
node esm.mjs $ADAPTERS

echo "[smoke] Node, CommonJS"
cat > cjs.cjs <<'JS'
{
    const line = '';
    const root = require(`vue-edit-form-inputs${line}`);
    if (typeof root.InputBuilder !== 'function') throw new Error(`require(vue-edit-form-inputs${line}) has no InputBuilder`);
    for (const adapter of process.argv.slice(2)) {
        const entry = require(`vue-edit-form-inputs${line}/adapters/${adapter}`);
        if (!entry.default) throw new Error(`require(${line}/adapters/${adapter}) has no pack`);
    }
    console.log(`  require('vue-edit-form-inputs${line}'): ${Object.keys(root).length} exports`);
}
JS
node cjs.cjs $ADAPTERS

echo "[smoke] strict TypeScript against the published declarations"
mkdir -p src
cat > tsconfig.json <<'JSON'
{
  "compilerOptions": {
    "target": "ES2020", "module": "ESNext", "moduleResolution": "bundler", "strict": true,
    "skipLibCheck": false, "noEmit": true, "jsx": "preserve", "lib": ["ES2020", "DOM"], "types": []
  },
  "include": ["src/**/*.ts", "src/**/*.vue"]
}
JSON
cat > src/main.ts <<'TS'
import { createApp } from 'vue';
import EditFormInputsPlugin, {
    EditFormInputs, InputBuilder, registerAdapterPack, resolveAdapterComponent, extractSchemaDefaults, version,
    type AdapterPack, type AdapterKey, type TBaseFormInputSchema
} from 'vue-edit-form-inputs';
import nativePack, { adapter as nativeAdapter } from 'vue-edit-form-inputs/adapters/native';
import type bootstrapPack from 'vue-edit-form-inputs/adapters/bootstrap-vue3';
import type vuetifyPack from 'vue-edit-form-inputs/adapters/vuetify3';
import 'vue-edit-form-inputs/style.css';

const schema: TBaseFormInputSchema[] = [{ key: 'name', type: 'text', label: 'Name' } as TBaseFormInputSchema];
const key: AdapterKey = 'native';
const custom: AdapterPack = { key: 'tailwind', components: {} };
const packs: Array<typeof bootstrapPack | typeof vuetifyPack | AdapterPack> = [nativePack, custom];

registerAdapterPack(custom);
resolveAdapterComponent('text', key, null);
extractSchemaDefaults(schema);
InputBuilder.text('name');

createApp(EditFormInputs, { schema, modelValue: {} })
    .use(EditFormInputsPlugin)
    .use(EditFormInputsPlugin, { uiAdapter: 'tailwind' })
    .mount('#app');

export { packs, nativeAdapter, version };
TS
npx vue-tsc -p tsconfig.json
echo "  vue-tsc --noEmit (strict, skipLibCheck off): no error"

echo "[smoke] native adapter by default: a form renders in jsdom"
cat > render.mjs <<'JS'
import { JSDOM } from 'jsdom';
const dom = new JSDOM('<!doctype html><div id="app"></div>', { pretendToBeVisual: true });
globalThis.window = dom.window;
for (const key of Object.getOwnPropertyNames(dom.window)) {
    if (!(key in globalThis)) Object.defineProperty(globalThis, key, { get: () => dom.window[key], configurable: true });
}
const { createApp, nextTick } = await import('vue');
const { default: Plugin, EditFormInputs } = await import('vue-edit-form-inputs');
const schema = [
    { key: 'name', type: 'text', label: 'Name' },
    { key: 'email', type: 'email', label: 'Email' },
    { key: 'agree', type: 'checkbox', label: 'Agree' },
    // Heavy types load on first use: their chunks must resolve from the installed package too.
    { key: 'country', type: 'select', label: 'Country', searchable: true, params: { items: [{ value: 'ua', text: 'Ukraine' }] } },
    { key: 'swatch', type: 'color-palette', label: 'Swatch' },
    { key: 'rows', type: 'list', label: 'Rows', inputs: [{ key: 'cell', type: 'text', label: 'Cell' }] },
];
const app = createApp(EditFormInputs, { schema, modelValue: { name: 'Ada' } });
app.use(Plugin); // no options: the default adapter
app.mount('#app');
for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 25)); await nextTick(); }
const html = document.getElementById('app').innerHTML;
const inputs = document.querySelectorAll('#app input');
if (inputs.length < 3) throw new Error(`expected 3 inputs, rendered ${inputs.length}: ${html.slice(0, 400)}`);
if (document.querySelector('#app input[type=text]').value !== 'Ada') throw new Error('the model value did not reach the field');
if (/\bb-form|\bv-input|\bv-field|\bv-label/.test(html)) throw new Error('a Bootstrap-Vue or Vuetify component in the default (native) render: ' + html.slice(0, 400));
if (!document.querySelector('#app [role=combobox]')) throw new Error('the combobox (a lazy chunk) did not render: ' + html.slice(0, 400));
if (!document.querySelector('#app .efi-color-palette')) throw new Error('the color palette (a lazy chunk) did not render: ' + html.slice(0, 400));
if (!html.includes('Add')) throw new Error('the list (a lazy chunk) did not render: ' + html.slice(0, 400));
console.log(`  ${inputs.length} native inputs rendered, plus a lazy combobox, color palette and list; no Bootstrap-Vue or Vuetify component`);
process.exit(0);
JS
node render.mjs

echo "[smoke] vite build with no UI framework installed, and the bundle budgets"
cat > index.html <<'HTML'
<!doctype html><html><body><div id="app"></div><script type="module" src="/src/main.ts"></script></body></html>
HTML
cat > base.html <<'HTML'
<!doctype html><html><body><div id="app"></div><script type="module" src="/src/base.ts"></script></body></html>
HTML
cat > parse.html <<'HTML'
<!doctype html><html><body><div id="app"></div><script type="module" src="/src/parse.ts"></script></body></html>
HTML
cat > src/base.ts <<'TS'
import { createApp } from 'vue';
createApp({ render: () => null }).mount('#app');
TS
cat > src/parse.ts <<'TS'
import { createApp } from 'vue';
import { parseRules } from 'vue-edit-form-inputs';
createApp({ render: () => null }).mount('#app');
console.log(parseRules('required|min:3'));
TS
cat > vite.config.js <<'JS'
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
export default defineConfig({ plugins: [vue()], logLevel: 'warn', build: { rollupOptions: { input: process.env.ENTRY || 'index.html' } } });
JS
cat > gzip.mjs <<'JS'
import fs from 'node:fs';
import zlib from 'node:zlib';
const [dir, html] = process.argv.slice(2);
const size = file => zlib.gzipSync(fs.readFileSync(dir + '/assets/' + file), { level: 9 }).length;
let total = 0;
for (const file of fs.readdirSync(dir + '/assets')) {
    if (file.endsWith('.js')) total += size(file);
}
// What the page loads at start: the scripts and module preloads its HTML names (a dynamic import() is not among them).
let start = 0;
for (const [, file] of fs.readFileSync(dir + '/' + html, 'utf8').matchAll(/(?:src|href)="[^"]*\/assets\/([^"]+\.js)"/g)) start += size(file);
console.log(start + ' ' + total);
JS
ENTRY=base.html npx vite build --outDir out-base
ENTRY=parse.html npx vite build --outDir out-parse
npx vite build --outDir out-full
BASE="$(node gzip.mjs out-base base.html | cut -d' ' -f1)"; PARSE="$(node gzip.mjs out-parse parse.html | cut -d' ' -f1)"
FULL="$(node gzip.mjs out-full index.html | cut -d' ' -f1)"; ALL="$(node gzip.mjs out-full index.html | cut -d' ' -f2)"
PARSE_OVER=$((PARSE - BASE)); FULL_OVER=$((FULL - BASE)); ALL_OVER=$((ALL - BASE))
echo "  vite build: $(ls out-full/assets | wc -l) asset(s)"
echo "  gzip js: bare Vue app $BASE B; + parseRules only $PARSE_OVER B (budget $PARSE_RULES_BUDGET); + full form at start $FULL_OVER B (budget $FULL_APP_BUDGET); + every lazy type loaded $ALL_OVER B (budget $ALL_CHUNKS_BUDGET)"
[ "$PARSE_OVER" -le "$PARSE_RULES_BUDGET" ] || { echo "[smoke] importing parseRules alone costs $PARSE_OVER B gzip (budget $PARSE_RULES_BUDGET): the root is no longer tree-shakeable (a side effect, or a non-tree-shakeable dependency, came back)"; exit 1; }
[ "$FULL_OVER" -le "$FULL_APP_BUDGET" ] || { echo "[smoke] the full form costs $FULL_OVER B gzip at start (budget $FULL_APP_BUDGET): a heavy field type or structure is no longer a chunk of its own, or the core grew"; exit 1; }
[ "$ALL_OVER" -le "$ALL_CHUNKS_BUDGET" ] || { echo "[smoke] the full form with every lazy type loaded costs $ALL_OVER B gzip (budget $ALL_CHUNKS_BUDGET)"; exit 1; }
ls out-full/assets/*.css >/dev/null 2>&1 || { echo "[smoke] the stylesheet (vue-edit-form-inputs/style.css) is not in the build"; exit 1; }

echo "[smoke] PASSED"
