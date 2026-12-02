<template>
  <div class="shell">
    <header class="top">
      <a class="brand" href="#/kitchen-sink"
        >vue-edit-form-inputs <small>{{ t('brand.demo') }}</small></a
      >
      <nav :aria-label="t('nav.label')">
        <a
          v-for="page in pages"
          :key="page.id"
          :href="`#/${page.id}`"
          :class="{ active: page.id === current.id }"
          :aria-current="page.id === current.id ? 'page' : undefined"
          >{{ t(page.title) }}</a
        >
      </nav>
      <settings-bar />
    </header>

    <main>
      <Suspense>
        <component :is="current.component" :key="current.id" />
        <template #fallback>
          <p class="muted">{{ t('common.loading') }}</p>
        </template>
      </Suspense>
    </main>
  </div>
</template>

<script lang="ts">
import { defineAsyncComponent, defineComponent } from 'vue';
import SettingsBar from './components/SettingsBar.vue';
import { t, type ChromeKey } from './i18n';
import { settings } from './settings';

// Each page is its own chunk: a visitor downloads the pages he opens.
const PAGES: { id: string; title: ChromeKey; component: any }[] = [
  {
    id: 'kitchen-sink',
    title: 'nav.kitchen',
    component: defineAsyncComponent(() => import('./pages/KitchenSink.vue'))
  },
  {
    id: 'validation',
    title: 'nav.validation',
    component: defineAsyncComponent(() => import('./pages/ValidationPage.vue'))
  },
  {
    id: 'structures',
    title: 'nav.structures',
    component: defineAsyncComponent(() => import('./pages/StructuresPage.vue'))
  },
  {
    id: 'form-state',
    title: 'nav.formState',
    component: defineAsyncComponent(() => import('./pages/FormStatePage.vue'))
  },
  {
    id: 'remote-data',
    title: 'nav.remote',
    component: defineAsyncComponent(() => import('./pages/RemoteDataPage.vue'))
  },
  {
    id: 'multilingual',
    title: 'nav.multilingual',
    component: defineAsyncComponent(() => import('./pages/MultilingualPage.vue'))
  },
  { id: 'theming', title: 'nav.theming', component: defineAsyncComponent(() => import('./pages/ThemingPage.vue')) },
  { id: 'adapters', title: 'nav.adapters', component: defineAsyncComponent(() => import('./pages/AdapterPage.vue')) },
  {
    id: 'playground',
    title: 'nav.playground',
    component: defineAsyncComponent(() => import('./pages/PlaygroundPage.vue'))
  }
];

export default defineComponent({
  components: { SettingsBar },
  data() {
    // Hash routing: no router dependency, and it works under any base path (a static file server).
    return { hash: window.location.hash };
  },
  computed: {
    // Returned as is (not made reactive): the entries hold components.
    pages: () => PAGES,
    current(): (typeof PAGES)[number] {
      return PAGES.find(p => this.hash === `#/${p.id}`) || PAGES[0];
    },
    locale: () => settings.locale
  },
  watch: {
    locale: {
      immediate: true,
      handler(value: string) {
        document.documentElement.setAttribute('lang', value);
      }
    }
  },
  created() {
    window.addEventListener('hashchange', this.onHashChange);
  },
  beforeUnmount() {
    window.removeEventListener('hashchange', this.onHashChange);
  },
  methods: {
    t,
    onHashChange() {
      this.hash = window.location.hash;
    }
  }
});
</script>
