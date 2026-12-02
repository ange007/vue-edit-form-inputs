<template>
  <div>
    <h1>{{ t('nav.remote') }}</h1>
    <t tag="p" class="intro" k="remote.intro" />

    <div class="grid">
      <section class="panel">
        <demo-form v-model="data" :schema="schema" />
      </section>
      <aside>
        <model-view :value="data" />
        <div class="panel">
          <h3>{{ t('remote.log') }}</h3>
          <ul class="log">
            <li v-for="(line, i) in lines" :key="i">{{ line }}</li>
            <li v-if="!lines.length" class="muted">{{ t('remote.noCalls') }}</li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, markRaw } from 'vue';
import DemoForm from '../components/DemoForm.vue';
import ModelView from '../components/ModelView.vue';
import T from '../components/T.vue';
import { t } from '../i18n';
import { createMockApi } from '../mock';
import { buildRemoteSchema } from '../schemas';

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return {
      data: {} as Record<string, any>,
      lines: [] as string[],
      schema: markRaw(
        buildRemoteSchema(
          createMockApi(text => {
            this.lines = [...this.lines, text].slice(-12);
          })
        )
      )
    };
  },
  methods: { t }
});
</script>
