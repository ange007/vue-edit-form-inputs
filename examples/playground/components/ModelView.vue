<template>
  <details class="model-view panel" open>
    <summary>{{ title || t('common.model') }}</summary>
    <pre>{{ json }}</pre>
  </details>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { t } from '../i18n';

export default defineComponent({
  props: {
    value: { type: null as unknown as PropType<unknown>, required: true },
    title: { type: String, default: undefined }
  },
  computed: {
    json(): string {
      return JSON.stringify(this.value, (_k, v) => (v instanceof File ? `File(${v.name})` : v), 2);
    }
  },
  methods: { t }
});
</script>
