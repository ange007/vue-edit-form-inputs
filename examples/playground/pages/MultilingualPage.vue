<template>
  <div>
    <h1>{{ t('nav.multilingual') }}</h1>
    <t tag="p" class="intro" k="ml.intro1" />
    <t tag="p" class="intro" k="ml.intro2" />
    <t tag="p" class="intro" k="ml.intro3" />

    <!-- Part A: a multilingual form - the form selector is the only language choice, fields only show a mark -->
    <div class="ml-part ml-part--first">
      <t tag="h2" k="ml.partA.title" />
      <t tag="p" k="ml.partA.text" />
    </div>

    <div class="grid">
      <section class="panel">
        <demo-form
          ref="formA"
          v-model="dataA"
          :schema="schemaA"
          :is-multi-lang="true"
          :lang-list="langList"
          :is-flatten="false"
        />
        <div class="toolbar">
          <button type="button" class="demo-btn primary" @click="validate">{{ t('ml.validate') }}</button>
        </div>
        <p v-if="result" class="note">{{ result }}</p>
      </section>
      <aside>
        <model-view :value="dataA" />
      </aside>
    </div>

    <!-- Part B: an ordinary form - each translatable field chooses its own language with its switch -->
    <div class="ml-part">
      <t tag="h2" k="ml.partB.title" />
      <t tag="p" k="ml.partB.text" />
    </div>

    <div class="grid">
      <section class="panel">
        <demo-form v-model="dataB" :schema="schemaB" :lang-list="langList" :is-flatten="false" />
      </section>
      <aside>
        <model-view :value="dataB" />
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
import {
  MULTILANG_LIST as langList,
  multilingualSample,
  multilingualSchema as schemaA,
  translatableFieldsSample,
  translatableFieldsSchema as schemaB
} from '../schemas';

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return {
      dataA: JSON.parse(JSON.stringify(multilingualSample)) as Record<string, any>,
      dataB: JSON.parse(JSON.stringify(translatableFieldsSample)) as Record<string, any>,
      result: '',
      langList: markRaw(langList),
      schemaA: markRaw(schemaA),
      schemaB: markRaw(schemaB)
    };
  },
  methods: {
    t,
    async validate() {
      const { valid, errors } = await (this.$refs.formA as any).validate();

      this.result = valid ? t('ml.valid') : t('ml.invalid', { fields: Object.keys(errors).join(', ') });
    }
  }
});
</script>

<style scoped>
.ml-part {
  margin: 1.5rem 0 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid rgba(127, 127, 127, 0.35);
}
.ml-part--first {
  margin-top: 0.5rem;
  border-top: 0;
}
.ml-part h2 {
  margin: 0 0 0.25rem;
  font-size: 1.15rem;
}
.ml-part p {
  margin: 0;
  opacity: 0.8;
}
</style>
