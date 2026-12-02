<template>
  <v-tabs :model-value="currentIndex" :aria-label="listLabel || undefined" @update:model-value="handleChange">
    <v-tab
      v-for="(tab, index) in languageTabs"
      :id="tab.id || undefined"
      :key="tab.lang"
      :value="index"
      :data-lang="tab.lang"
      :aria-controls="panelId || undefined"
      :aria-label="tab.ariaLabel"
      :title="tab.ariaLabel"
    >
      <span>{{ tab.label }}</span>
    </v-tab>
  </v-tabs>
</template>

<script>
import { VTabs, VTab } from 'vuetify/components';
import { resolveTabs } from '../tabs';

export default {
  name: 'Vuetify3LanguageSelector',
  components: {
    VTabs,
    VTab
  },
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
    },
    currentIndex() {
      return this.languageTabs.findIndex(tab => tab.lang === this.currentLanguage);
    }
  },
  methods: {
    handleChange(index) {
      if (index >= 0 && index < this.languageTabs.length) {
        this.$emit('change', this.languageTabs[index].lang);
      }
    }
  }
};
</script>
