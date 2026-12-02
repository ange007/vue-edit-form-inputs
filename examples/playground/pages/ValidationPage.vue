<template>
  <div>
    <h1>{{ t('nav.validation') }}</h1>
    <t tag="p" class="intro" k="validation.intro" />

    <div class="grid">
      <section class="panel">
        <demo-form
          ref="form"
          v-model="data"
          :schema="schema"
          :rules="rules"
          :error-adapter="adapters"
          @submit="onSubmit"
          @invalid="onInvalid"
        />

        <div class="toolbar">
          <button type="button" class="demo-btn primary" @click="submit">{{ t('btn.submit') }}</button>
          <button type="button" class="demo-btn" @click="clearErrors">{{ t('validation.clear') }}</button>
        </div>
      </section>

      <aside>
        <div class="panel">
          <h3>{{ t('validation.server') }}</h3>
          <t tag="p" class="muted" k="validation.serverHint" />
          <div class="toolbar vertical">
            <button type="button" class="demo-btn" @click="respond('Laravel 422', serverResponses.laravel)">
              {{ t('validation.laravel') }}
            </button>
            <button type="button" class="demo-btn" @click="respond('JSON:API 422', serverResponses.jsonApi)">
              {{ t('validation.jsonApi') }}
            </button>
            <button
              type="button"
              class="demo-btn"
              @click="respond('Problem Details 422', serverResponses.problemDetails)"
            >
              {{ t('validation.problem') }}
            </button>
            <button type="button" class="demo-btn" @click="respond('Network error', new Error('Network down'))">
              {{ t('validation.network') }}
            </button>
          </div>
          <p v-if="note" class="note">{{ note }}</p>
          <t tag="p" class="muted" k="validation.vat" />
        </div>

        <model-view :value="data" />
      </aside>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, markRaw } from 'vue';
import { jsonApiErrors, laravelErrors, problemDetailsErrors } from '../../../src';
import DemoForm from '../components/DemoForm.vue';
import ModelView from '../components/ModelView.vue';
import T from '../components/T.vue';
import { t } from '../i18n';
import { serverResponses, validationRules as rules, validationSchema as schema } from '../schemas';

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return {
      data: {} as Record<string, any>,
      note: '',
      schema: markRaw(schema),
      rules: markRaw(rules),
      serverResponses: markRaw(serverResponses),
      // The first adapter that recognises the body wins; an Error is recognised by none.
      adapters: markRaw([laravelErrors, jsonApiErrors, problemDetailsErrors])
    };
  },
  methods: {
    t,
    clearErrors() {
      (this.$refs.form as any).clearErrors();
    },
    respond(label: string, body: unknown) {
      const shown = (this.$refs.form as any).setErrors(body);

      this.note = shown
        ? `${label}: the errors are shown under the fields.`
        : `${label}: setErrors() returned false - not a validation error, nothing is shown.`;
    },
    async submit() {
      const ok = await (this.$refs.form as any).submit();

      this.note = ok
        ? 'submit(): valid, the submit event fired.'
        : 'submit(): invalid, the first invalid field is focused.';
    },
    onSubmit(payload: unknown) {
      this.note = `submit event: ${JSON.stringify(payload)}`;
    },
    onInvalid(errors: Record<string, unknown>) {
      this.note = `invalid event: ${Object.keys(errors).join(', ')}`;
    }
  }
});
</script>
