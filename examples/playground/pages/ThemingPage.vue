<template>
  <div>
    <h1>{{ t('nav.theming') }}</h1>
    <t tag="p" class="intro" k="theming.intro" />

    <div class="grid">
      <section class="panel">
        <demo-form v-model="data" :schema="schema" />
      </section>
      <aside>
        <div class="panel">
          <h3>{{ t('theming.switches') }}</h3>
          <label class="check"
            ><input v-model="theme.dark" type="checkbox" /> {{ t('theming.dark') }}
            <code>data-theme="dark"</code></label
          >
          <label class="check"
            ><input v-model="theme.rtl" type="checkbox" /> {{ t('theming.rtl') }} <code>dir="rtl"</code></label
          >
          <p class="muted">{{ t('theming.global') }}</p>
        </div>
        <div class="panel">
          <h3>{{ t('theming.tokens') }}</h3>
          <label class="field-row">
            <span><code>--efi-color-primary</code></span>
            <input v-model="theme.primary" type="color" />
          </label>
          <label class="field-row">
            <span><code>--efi-radius</code> {{ theme.radius }}rem</span>
            <input v-model.number="theme.radius" type="range" min="0" max="1.5" step="0.05" />
          </label>
          <button type="button" class="demo-btn" @click="resetTokens">{{ t('theming.reset') }}</button>
          <pre class="css">
:root {
  --efi-color-primary: {{ theme.primary }};
  --efi-radius: {{ theme.radius }}rem;
}</pre>
        </div>
      </aside>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, markRaw } from 'vue';
import DemoForm from '../components/DemoForm.vue';
import T from '../components/T.vue';
import { t } from '../i18n';
import { themingSchema as schema } from '../schemas';
import { resetTokens, theme } from '../theme';

export default defineComponent({
  components: { DemoForm, T },
  data() {
    return { data: {} as Record<string, any>, schema: markRaw(schema), theme };
  },
  methods: { t, resetTokens }
});
</script>
