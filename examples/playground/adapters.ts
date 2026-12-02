/**
 * The UI-adapter loader of the demo. One entry per adapter; a framework (its code, its adapter pack and
 * its stylesheet) is fetched only when the adapter is first chosen. A stylesheet is kept as a string in
 * its own <style data-demo-adapter="..."> element that is switched on only while its adapter is active, so
 * going back to native really drops Bootstrap / Vuetify / Tailwind CSS (no reload).
 */
import { reactive, ref, watch, watchEffect, type App } from 'vue';
import { ADAPTER_IDS, settings, type AdapterId } from './settings';
import { theme } from './theme';

interface AdapterDef {
  label: string;
  /** The `ui-adapter` value of the library. */
  prop: string;
  /** Installs the framework into the app, and returns its CSS. */
  load?: (app: App) => Promise<string>;
}

let vuetify: any = null;

async function loadBootstrap(app: App): Promise<string> {
  const [bvn, css, bvnCss] = await Promise.all([
    import('bootstrap-vue-next'),
    import('bootstrap/dist/css/bootstrap.min.css?inline'),
    import('bootstrap-vue-next/dist/bootstrap-vue-next.css?inline'),
    // Registers the bootstrap field components in the library's registry (once).
    import('../../src/entries/adapters/bootstrap-vue3')
  ]);

  app.use(bvn.createBootstrap());

  // The B* components, registered globally (the library's adapter fields and structures use them).
  for (const [name, component] of Object.entries(bvn)) {
    if (/^B[A-Z]/.test(name) && component && !app.component(name)) {
      app.component(name, component as any);
    }
  }

  return `${css.default}\n${bvnCss.default}`;
}

async function loadVuetify(app: App): Promise<string> {
  const [{ createVuetify }, components, directives, css, { iconOptions }] = await Promise.all([
    import('vuetify'),
    import('vuetify/components'),
    import('vuetify/directives'),
    import('vuetify/dist/vuetify.min.css?inline'),
    import('./vuetifyIcons'),
    import('../../src/entries/adapters/vuetify3')
  ]);

  vuetify = createVuetify({
    components,
    directives,
    icons: iconOptions,
    theme: { defaultTheme: theme.dark ? 'dark' : 'light' }
  });
  app.use(vuetify);

  return css.default;
}

async function loadTailwind(): Promise<string> {
  const [css] = await Promise.all([import('./tailwind.css?inline'), import('../../src/entries/adapters/tailwind')]);

  return css.default;
}

export const ADAPTERS: Record<AdapterId, AdapterDef> = {
  native: { label: 'native', prop: 'native' },
  bootstrap: { label: 'bootstrap-vue-next', prop: 'bootstrap3', load: loadBootstrap },
  vuetify: { label: 'Vuetify 3', prop: 'vuetify3', load: loadVuetify },
  tailwind: { label: 'Tailwind', prop: 'tailwind', load: loadTailwind }
};

/** `loading`: being fetched; `ready`: installed; `failed`: could not be loaded (the reason is in `failures`). */
export const status = reactive<Record<AdapterId, 'idle' | 'loading' | 'ready' | 'failed'>>({
  native: 'ready',
  bootstrap: 'idle',
  vuetify: 'idle',
  tailwind: 'idle'
});
export const failures = reactive<Partial<Record<AdapterId, string>>>({});

/** The adapter the forms are drawn with: it follows `settings.adapter` once that one has loaded. */
export const applied = ref<AdapterId>('native');
/** The Adapters page asks for every stylesheet at once (side by side comparison). */
export const compare = ref(false);

const pending: Partial<Record<AdapterId, Promise<void>>> = {};
const styleEls: Partial<Record<AdapterId, HTMLStyleElement>> = {};
let appRef: App | null = null;

// The module keeps state that main.ts sets once (initAdapters): a hot replacement would leave a fresh copy without it.
if (import.meta.hot) {
  import.meta.hot.decline();
}

/** Loads an adapter once; resolves when it is ready, rejects (and marks it failed) when it cannot be loaded. */
export function ensureAdapter(id: AdapterId): Promise<void> {
  const def = ADAPTERS[id];

  if (!def.load || status[id] === 'ready') {
    return Promise.resolve();
  }

  if (status[id] === 'failed') {
    return Promise.reject(new Error(failures[id]));
  }

  if (!appRef) {
    return Promise.reject(new Error('initAdapters(app) must be called before an adapter is loaded'));
  }

  if (!pending[id]) {
    status[id] = 'loading';
    pending[id] = def
      .load(appRef)
      .then(css => {
        const el = document.createElement('style');

        el.setAttribute('data-demo-adapter', id);
        el.setAttribute('media', 'not all');
        el.textContent = css;
        document.head.appendChild(el);
        styleEls[id] = el;
        status[id] = 'ready';
      })
      .catch(error => {
        status[id] = 'failed';
        failures[id] = (error as Error).message || String(error);
        throw error;
      });
  }

  return pending[id]!;
}

/** Call once, after the app is created. */
export function initAdapters(app: App): void {
  appRef = app;

  watch(
    () => settings.adapter,
    async id => {
      try {
        await ensureAdapter(id);
        applied.value = id;
      } catch {
        applied.value = 'native';
        settings.adapter = 'native';
      }
    },
    { immediate: true }
  );

  // A stylesheet is on only for the adapter in use (or for all of them on the comparison page).
  watchEffect(
    () => {
      for (const id of ADAPTER_IDS) {
        const el = styleEls[id];
        const ready = status[id] === 'ready';
        const on = compare.value ? ready : applied.value === id;

        if (el) {
          if (on) {
            el.removeAttribute('media');
          } else {
            el.setAttribute('media', 'not all');
          }
        }
      }

      // Vuetify writes its theme colours into its own <style>: it follows the adapter as well.
      const themeSheet = document.getElementById('vuetify-theme-stylesheet');

      if (themeSheet && status.vuetify === 'ready') {
        if (compare.value || applied.value === 'vuetify') {
          themeSheet.removeAttribute('media');
        } else {
          themeSheet.setAttribute('media', 'not all');
        }
      }
    },
    { flush: 'post' }
  );

  // Vuetify follows dark mode through its own theme.
  watchEffect(() => {
    if (status.vuetify === 'ready' && vuetify) {
      vuetify.theme.change(theme.dark ? 'dark' : 'light');
    }
  });

  // ... and through its own locale for the text direction (what its components read with useRtl()).
  watchEffect(() => {
    if (status.vuetify === 'ready' && vuetify) {
      vuetify.locale.rtl.value = { ...vuetify.locale.rtl.value, [vuetify.locale.current.value]: theme.rtl };
    }
  });
}
