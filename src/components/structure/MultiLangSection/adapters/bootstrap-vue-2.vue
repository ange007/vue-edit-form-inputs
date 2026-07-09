<template>
  <b-tabs pills :value="currentIndex" @input="handleChange">
    <b-tab
      v-for="lang in languages"
      :key="lang"
      :title="getLanguageLabel(lang)"
    />
  </b-tabs>
</template>

<script>
export default {
  name: 'BootstrapVue2LanguageSelector',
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
