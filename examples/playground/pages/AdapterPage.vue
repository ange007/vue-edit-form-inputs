<template>
  <div>
    <h1>{{ t('nav.adapters') }}</h1>
    <t tag="p" class="intro" k="adapters.intro" />
    <p class="note">{{ t('adapters.note') }}</p>

    <div class="cols">
      <section v-for="id in ADAPTER_IDS" :key="id" class="panel" :data-adapter="id">
        <h3>{{ ADAPTERS[id].label }}</h3>
        <p v-if="status[id] === 'failed'" class="bad">{{ t('bar.unavailable', { reason: failures[id] || '' }) }}</p>
        <p v-else-if="status[id] !== 'ready'" class="muted">{{ t('bar.loading', { name: ADAPTERS[id].label }) }}</p>
        <demo-form v-else v-model="data" :schema="schema" :is-flatten="false" :ui-adapter="ADAPTERS[id].prop" />
      </section>
    </div>

    <model-view :value="data" />
  </div>
</template>

<script lang="ts">
import { defineComponent, markRaw } from 'vue';
import { ADAPTERS, compare, ensureAdapter, failures, status } from '../adapters';
import DemoForm from '../components/DemoForm.vue';
import ModelView from '../components/ModelView.vue';
import T from '../components/T.vue';
import { t } from '../i18n';
import { adapterSchema as schema } from '../schemas';
import { ADAPTER_IDS } from '../settings';

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return {
      data: {} as Record<string, any>,
      schema: markRaw(schema),
      ADAPTER_IDS,
      ADAPTERS: markRaw(ADAPTERS),
      status,
      failures
    };
  },
  created() {
    // All four stylesheets are on while this page is open (and only then), so each column looks like its own framework.
    compare.value = true;
    ADAPTER_IDS.forEach(id => ensureAdapter(id).catch(() => undefined));
  },
  beforeUnmount() {
    compare.value = false;
  },
  methods: { t }
});
</script>
