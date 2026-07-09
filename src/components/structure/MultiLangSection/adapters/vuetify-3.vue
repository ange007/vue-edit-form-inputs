<template>
  <v-tabs :model-value="currentIndex" @update:model-value="handleChange">
    <v-tab
      v-for="lang in languages"
      :key="lang"
      :value="languages.indexOf(lang)"
    >
      {{ getLanguageLabel(lang) }}
    </v-tab>
  </v-tabs>
</template>

<script>
import { VTabs, VTab } from 'vuetify/components';

export default {
  name: 'Vuetify3LanguageSelector',
  components: {
    VTabs,
    VTab
  },
  props: {
    languages: {
      type: Array,
      required: true
    },
    currentLanguage: {
      type: String,
      required: true
    },
    languageLabels: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['change'],
  computed: {
    currentIndex() {
      return this.languages.indexOf(this.currentLanguage);
    }
  },
  methods: {
    getLanguageLabel(lang) {
      if (this.languageLabels && this.languageLabels[lang]) {
        return this.languageLabels[lang];
      }

      return lang.toUpperCase();
    },
    handleChange(index) {
      if (index >= 0 && index < this.languages.length) {
        this.$emit('change', this.languages[index]);
      }
    }
  }
};
</script>
