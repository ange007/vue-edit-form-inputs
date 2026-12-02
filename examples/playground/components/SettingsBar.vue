<template>
  <div class="settings-bar" role="group" :aria-label="t('bar.label')">
    <label class="check"> <input v-model="theme.dark" type="checkbox" data-testid="dark" /> {{ t('bar.dark') }} </label>
    <label class="check"> <input v-model="theme.rtl" type="checkbox" data-testid="rtl" /> {{ t('bar.rtl') }} </label>

    <label class="check">
      {{ t('bar.adapter') }}
      <select v-model="settings.adapter" data-testid="adapter">
        <option
          v-for="id in ADAPTER_IDS"
          :key="id"
          :value="id"
          :disabled="status[id] === 'failed'"
          :title="failures[id]"
        >
          {{ optionLabel(id) }}
        </option>
      </select>
    </label>

    <label class="check">
      {{ t('bar.language') }}
      <select v-model="settings.locale" data-testid="locale">
        <option v-for="code in LOCALES" :key="code" :value="code">{{ code.toUpperCase() }}</option>
      </select>
    </label>

    <label class="check">
      <input v-model="settings.disabled" type="checkbox" data-testid="disabled" /> {{ t('bar.disabled') }}
    </label>
    <label class="check">
      <input v-model="settings.readonly" type="checkbox" data-testid="readonly" /> {{ t('bar.readonly') }}
    </label>

    <span v-if="loadingName" class="muted" role="status">{{ t('bar.loading', { name: loadingName }) }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { ADAPTERS, failures, status } from '../adapters';
import { t } from '../i18n';
import { ADAPTER_IDS, LOCALES, settings, type AdapterId } from '../settings';
import { theme } from '../theme';

export default defineComponent({
  data() {
    return { ADAPTER_IDS, LOCALES, settings, status, failures, theme };
  },
  computed: {
    loadingName(): string {
      const id = ADAPTER_IDS.find(candidate => status[candidate] === 'loading');

      return id ? ADAPTERS[id].label : '';
    }
  },
  methods: {
    t,
    optionLabel(id: AdapterId): string {
      return status[id] === 'failed'
        ? `${ADAPTERS[id].label} (${t('bar.unavailable', { reason: failures[id] || '' })})`
        : ADAPTERS[id].label;
    }
  }
});
</script>
