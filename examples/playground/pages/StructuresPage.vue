<template>
  <div>
    <h1>{{ t('nav.structures') }}</h1>
    <t tag="p" class="intro" k="structures.intro" />

    <div class="grid">
      <section class="panel">
        <demo-form ref="form" v-model="data" :schema="schema" :is-flatten="false" />
        <div class="toolbar">
          <button type="button" class="demo-btn primary" @click="validate">{{ t('btn.validate') }}</button>
        </div>
      </section>
      <aside>
        <model-view :value="data" />
        <p v-if="result" class="note">{{ result }}</p>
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
import { structuresSchema as schema } from '../schemas';

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return {
      data: { contacts: [{ person: 'Ada', phone: '' }] } as Record<string, any>,
      result: '',
      schema: markRaw(schema)
    };
  },
  methods: {
    t,
    async validate() {
      const { valid, errors } = await (this.$refs.form as any).validate();

      this.result = valid ? 'validate(): valid.' : `validate(): invalid - ${Object.keys(errors).join(', ')}`;
    }
  }
});
</script>
