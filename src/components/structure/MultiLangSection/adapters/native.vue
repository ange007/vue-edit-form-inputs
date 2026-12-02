<template>
  <div class="language-selector-native">
    <div class="efi-lang-tabs" role="tablist" :aria-label="listLabel || undefined">
      <button
        v-for="tab in languageTabs"
        :id="tab.id || undefined"
        :key="tab.lang"
        type="button"
        role="tab"
        :data-lang="tab.lang"
        :aria-selected="tab.lang === currentLanguage ? 'true' : 'false'"
        :aria-controls="panelId || undefined"
        :aria-label="tab.ariaLabel"
        :title="tab.ariaLabel"
        :tabindex="tab.lang === currentLanguage ? 0 : -1"
        :class="['efi-lang-tab', { 'is-active': tab.lang === currentLanguage }]"
        @click="$emit('change', tab.lang)"
        @keydown="onKeydown"
      >
        {{ tab.label }}
      </button>
    </div>
  </div>
</template>

<script>
import { resolveTabs, onTabKeydown } from '../tabs';

export default {
  name: 'NativeLanguageSelector',
  props: {
    languages: {
      type: Array,
      default: () => []
    },
    currentLanguage: {
      type: String,
      required: true
    },
    languageLabels: {
      type: Object,
      default: () => ({})
    },
    // one entry per language (code, label, filled, id, ariaLabel): see ../tabs.ts
    tabs: {
      type: Array,
      default: () => []
    },
    panelId: {
      type: String,
      default: ''
    },
    listLabel: {
      type: String,
      default: ''
    }
  },
  emits: ['change'],
  computed: {
    languageTabs() {
      return resolveTabs(this);
    }
  },
  methods: {
    onKeydown(event) {
      onTabKeydown(event, this.languageTabs, this.currentLanguage, lang => this.$emit('change', lang));
    }
  }
};
</script>

<style scoped>
.language-selector-native {
  margin-bottom: 1rem;
}
</style>
