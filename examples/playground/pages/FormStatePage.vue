<template>
  <div>
    <h1>{{ t('formState.title') }}</h1>
    <t tag="p" class="intro" k="formState.intro" />

    <div class="grid">
      <section class="panel">
        <demo-form
          :ref="setForm"
          v-model="data"
          :schema="schema"
          :busy="busy"
          :disabled="disabled"
          :readonly="readonly"
          @submit="onSubmit"
          @invalid="log('invalid event')"
        />

        <div class="toolbar">
          <button type="button" class="demo-btn" @click="run('validate()', () => form.validate())">validate()</button>
          <button type="button" class="demo-btn primary" @click="run('submit()', () => form.submit())">submit()</button>
          <button type="button" class="demo-btn" @click="form.reset()">reset()</button>
          <button type="button" class="demo-btn" @click="form.reset(snapshot)">reset(record)</button>
        </div>
        <div class="toolbar">
          <label class="check"><input v-model="busy" type="checkbox" /> busy</label>
          <label class="check"><input v-model="disabled" type="checkbox" /> disabled</label>
          <label class="check"><input v-model="readonly" type="checkbox" /> readonly</label>
        </div>
        <p class="muted">{{ t('formState.global') }}</p>
        <p class="muted">
          isDirty: <strong>{{ form?.isDirty }}</strong>, hasChanges: <strong>{{ form?.hasChanges }}</strong>, isValid:
          <strong>{{ form?.isValid }}</strong>
        </p>
      </section>

      <aside>
        <div class="panel">
          <h3>fieldMeta</h3>
          <table class="meta">
            <thead>
              <tr>
                <th>field</th>
                <th>touched</th>
                <th>dirty</th>
                <th>valid</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(m, key) in meta" :key="key">
                <td>{{ key }}</td>
                <td :class="{ on: m.touched }">{{ m.touched }}</td>
                <td :class="{ on: m.dirty }">{{ m.dirty }}</td>
                <td :class="m.valid ? 'ok' : 'bad'">{{ m.valid }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <model-view :value="data" />
        <div class="panel">
          <h3>{{ t('formState.events') }}</h3>
          <ul class="log">
            <li v-for="(line, i) in lines" :key="i">{{ line }}</li>
            <li v-if="!lines.length" class="muted">{{ t('formState.nothing') }}</li>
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
import { formStateSchema as schema, formStateSnapshot as snapshot } from '../schemas';

export default defineComponent({
  components: { DemoForm, ModelView, T },
  data() {
    return {
      // Kept in data (not in $refs) so that isDirty / fieldMeta read from the template stay reactive.
      form: null as any,
      data: {} as Record<string, any>,
      busy: false,
      disabled: false,
      readonly: false,
      lines: [] as string[],
      schema: markRaw(schema),
      snapshot: markRaw(snapshot)
    };
  },
  computed: {
    meta(): Record<string, { touched: boolean; dirty: boolean; valid: boolean }> {
      return this.form?.fieldMeta || {};
    }
  },
  methods: {
    t,
    setForm(instance: any) {
      this.form = instance;
    },
    log(text: string) {
      this.lines = [text, ...this.lines].slice(0, 8);
    },
    async run(label: string, fn: () => Promise<any>) {
      const result = await fn();

      this.log(`${label} -> ${typeof result === 'object' ? (result.valid ? 'valid' : 'invalid') : result}`);
    },
    async onSubmit(payload: unknown) {
      this.log(`submit event: ${JSON.stringify(payload)}`);
      // A host would save here: the form is busy (locked, aria-busy) until the "request" ends.
      this.busy = true;
      await new Promise(resolve => setTimeout(resolve, 1200));
      this.busy = false;
      this.form.reset(payload);
      this.log('saved: reset(payload), the record is the new baseline');
    }
  }
});
</script>
