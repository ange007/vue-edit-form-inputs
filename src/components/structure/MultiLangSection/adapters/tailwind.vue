<template>
  <div class="language-selector-tailwind">
    <div class="border-b border-gray-200">
      <nav class="flex -mb-px space-x-2" role="tablist">
        <button
          v-for="lang in languages"
          :key="lang"
          type="button"
          role="tab"
          :class="[
            'px-4 py-2 font-medium text-sm border-b-2 transition-colors',
            lang === currentLanguage
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
          @click="$emit('change', lang)"
        >
          {{ getLanguageLabel(lang) }}
        </button>
      </nav>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TailwindLanguageSelector',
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
  methods: {
    getLanguageLabel(lang) {
      if (this.languageLabels && this.languageLabels[lang]) {
        return this.languageLabels[lang];
      }

      return lang.toUpperCase();
    }
  }
};
</script>
