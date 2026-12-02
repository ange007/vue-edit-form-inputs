<template>
  <div>
    <h1>{{ t('nav.kitchen') }}</h1>
    <t tag="p" class="intro" k="kitchen.intro" :vars="{ n: schema.length }" />

    <div class="grid">
      <section class="panel">
        <demo-form v-model="data" :schema="schema" :options="{ upload: api.upload }" />
      </section>
      <aside>
        <model-view :value="data" />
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
import { kitchenSinkSchema as schema } from '../schemas';

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return { data: {} as Record<string, any>, schema: markRaw(schema), api: markRaw(createMockApi()) };
  },
  methods: { t }
});
</script>
