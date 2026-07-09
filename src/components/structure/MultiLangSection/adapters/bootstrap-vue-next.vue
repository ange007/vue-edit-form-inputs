<template>
  <b-tabs pills :model-value="currentIndex" @update:model-value="handleChange">
    <b-tab
      v-for="lang in languages"
      :key="lang"
      :title="getLanguageLabel(lang)"
    />
  </b-tabs>
</template>

<script>
import { BTabs, BTab } from 'bootstrap-vue-next';

export default {
  name: 'BootstrapVueNextLanguageSelector',
  components: {
    BTabs,
    BTab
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
