<template>
  <div>
    <h1>{{ t('pg.title') }}</h1>
    <t tag="p" class="intro" k="pg.intro" />

    <div class="grid">
      <section class="panel">
        <h3>{{ t('pg.schema') }}</h3>
        <textarea v-model="text" class="schema-json" spellcheck="false" data-testid="schema-json" />
        <div class="toolbar">
          <button type="button" class="demo-btn" @click="text = playgroundSample">{{ t('pg.reset') }}</button>
        </div>

        <h3>{{ t('pg.result') }}</h3>
        <p v-if="parseError" class="bad" role="alert" data-testid="parse-error">
          {{ t('pg.parseError', { message: parseError }) }}
        </p>
        <p v-else-if="!problems.length" class="ok" data-testid="schema-valid">{{ t('pg.valid') }}</p>
        <template v-else>
          <p class="bad">{{ t('pg.errors', { n: problems.length }) }} {{ t('pg.kept') }}</p>
          <ul class="log" data-testid="schema-problems">
            <li v-for="(problem, i) in problems" :key="i">{{ problem }}</li>
          </ul>
        </template>
      </section>

      <aside>
        <div class="panel">
          <h3>{{ t('pg.form') }}</h3>
          <demo-form :key="formKey" v-model="data" :schema="schema" :is-flatten="false" />
        </div>
        <model-view :value="data" />
      </aside>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, markRaw } from 'vue';
import { ValidationEngine } from '../../../src/core/ValidationEngine';
import { validateSchema } from '../../../src/schema/validateSchema';
import DemoForm from '../components/DemoForm.vue';
import ModelView from '../components/ModelView.vue';
import T from '../components/T.vue';
import { t } from '../i18n';
import { playgroundSample } from '../schemas';

const RULES = new ValidationEngine().getRules();
const check = (value: unknown) =>
  validateSchema(value, { rules: RULES }).errors.map(e => `${e.path || '(schema)'}: ${e.code} - ${e.message}`);

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return {
      text: playgroundSample as string,
      data: {} as Record<string, any>,
      // The schema the form is drawn from: the last text that parsed to an array.
      schema: markRaw(JSON.parse(playgroundSample) as any[]),
      parseError: '',
      formKey: 0,
      // What `validateSchema` says about the text as it is now (a parse error has no schema to check).
      problems: [] as string[],
      playgroundSample
    };
  },
  watch: {
    text: {
      immediate: true,
      handler(value: string) {
        let parsed: unknown;

        try {
          parsed = JSON.parse(value);
          this.parseError = '';
        } catch (error) {
          this.parseError = (error as Error).message;
          this.problems = [];

          return;
        }

        this.problems = check(parsed);

        // Only a schema the library accepts replaces the form; a half-typed one would break it.
        if (Array.isArray(parsed) && !this.problems.length) {
          this.schema = markRaw(parsed);
          this.formKey++;
        }
      }
    }
  },
  methods: { t }
});
</script>
