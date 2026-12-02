import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { resolve } from 'path';

/**
 * The library build: `vite build --config vite.config.lib.ts` (`npm run build:lib`).
 *
 * The package is Vue 3 only. It has the root
 * (`vue-edit-form-inputs`) plus one entry per UI framework adapter (`.../adapters/<name>`). The root
 * imports no framework adapter component; a host imports the one it uses, which registers its
 * field components in the root's registry - a chunk both entries share, so there is one registry.
 *
 * File names: an ES module is `.mjs` and CommonJS `.cjs` - the chunks too - so Node loads either
 * one the way the `exports` map says, in an SSR host as well as through a bundler. Everything that
 * is not this package's own file (vue, the UI frameworks) stays external; nothing third-party is compiled in.
 *
 * `auto` is the browser auto-install (`vue-edit-form-inputs/auto`), kept out of the root so the root has
 * no side effect (package.json `sideEffects`).
 */
const ENTRIES = {
  'vue-edit-form-inputs': 'src/index.ts',
  auto: 'src/auto.ts',
  'adapters/bootstrap-vue3': 'src/entries/adapters/bootstrap-vue3.ts',
  'adapters/vuetify3': 'src/entries/adapters/vuetify3.ts',
  'adapters/tailwind': 'src/entries/adapters/tailwind.ts',
  'adapters/native': 'src/entries/adapters/native.ts'
};

const LAZY_TYPES =
  'rich-text|color-palette|gradient|map|image|code|editor|date-range|select-search|Tabs|List|MultiLangSection|Accordion|CompactList';
const LAZY_MODULE = new RegExp(`[\/]src[\/]components[\/](?:inputs|structure)[\/](${LAZY_TYPES})[\/]`);
// A framework variant of a field is its own lazy chunk (the adapter entries); `utils` and `types` are used elsewhere.
const NOT_IN_TYPE_CHUNK = /[\/]adapters[\/](?!native\.)|[\/](?:utils|types)\.ts$/;

const lazyTypeOf = (id: string): string | undefined => {
  const type = LAZY_MODULE.exec(id);

  return type && !NOT_IN_TYPE_CHUNK.test(id) ? type[1] : undefined;
};

interface ModuleGraph {
  getModuleIds(): IterableIterator<string>;
  getModuleInfo(id: string): { isEntry: boolean; importedIds: readonly string[] } | null;
}

let eagerModules: Set<string> | undefined;

/** The modules an entry loads without an import(): the walk stops at a lazy type, which loads on first use. */
const findEagerModules = (graph: ModuleGraph): Set<string> => {
  const seen = new Set<string>();
  const visit = (id: string) => {
    if (seen.has(id) || lazyTypeOf(id)) {
      return;
    }

    seen.add(id);
    (graph.getModuleInfo(id)?.importedIds ?? []).forEach(visit);
  };

  for (const id of graph.getModuleIds()) {
    if (graph.getModuleInfo(id)?.isEntry) {
      visit(id);
    }
  }

  return seen;
};

/**
 * `parseRules` and its siblings are dependency free, but the shared chunk they would land in also holds
 * module-level work a host's bundler cannot drop (the plugin registry, the field-type registrations, ...). A
 * module is kept whole once one of its exports is used, so they get a chunk of their own: a host that
 * imports `parseRules` from the root then bundles only this one (`npm run smoke:consumer` budgets it).
 *
 * The heavy field types and structures load on first use (`components/inputComponents.ts`), so each is a chunk of its
 * own. The root also re-exports the components themselves, which would otherwise pull them into the chunk the root
 * loads: a named chunk stays separate, and a host's bundler drops the root's unused re-export of it. Rollup puts every
 * dependency of a named chunk into it too, so the modules the entries load eagerly are named `core` here, or the code
 * shared with a lazy type would move into that type's chunk and the core would import it back.
 */
const manualChunks = (id: string, graph: ModuleGraph) => {
  if (/[\/]src[\/]core[\/]ruleParser\.ts$/.test(id)) {
    return 'ruleParser';
  }

  const type = lazyTypeOf(id);

  if (type) {
    return type;
  }

  eagerModules = eagerModules || findEagerModules(graph);

  return eagerModules.has(id) && !graph.getModuleInfo(id)?.isEntry ? 'core' : undefined;
};

export default defineConfig(() => {
  return {
    plugins: [vue()],
    esbuild: {
      // Strip dev-only logs from production bundle. Keeps console.warn/error.
      pure: ['console.log', 'console.debug', 'console.info']
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      lib: {
        entry: Object.fromEntries(Object.entries(ENTRIES).map(([name, file]) => [name, resolve(__dirname, file)])),
        name: 'VueEditFormInputs'
      },
      cssCodeSplit: false,
      rollupOptions: {
        external: id => {
          if (id.startsWith('.') || id.startsWith('/') || id.startsWith('@/') || id.startsWith('\0')) return false;
          if (/^[a-zA-Z]:[\\/]/.test(id)) return false;
          return true;
        },
        // One output per format (so each names its own files): the entries at the top, the chunks
        // they share or load lazily (one per field adapter) in chunks/.
        output: (['es', 'cjs'] as const).map(format => {
          const ext = format === 'es' ? 'mjs' : 'cjs';

          return {
            format,
            exports: 'named' as const,
            entryFileNames: `[name].${ext}`,
            chunkFileNames: `chunks/[name]-[hash].${ext}`,
            manualChunks,
            assetFileNames: (assetInfo: { name?: string }) => {
              if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'style.css';
              return 'assets/[name][extname]';
            }
          };
        })
      }
    }
  };
});
