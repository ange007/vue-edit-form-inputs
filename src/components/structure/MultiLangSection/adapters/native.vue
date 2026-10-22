<template>
  <div class="language-selector-native">
    <div class="language-selector-wrapper">
      <label class="language-label">Language:</label>
      <select
        :value="currentLanguage"
        class="language-select"
        @change="$emit('change', $event.target.value)"
      >
        <option
          v-for="lang in languageOptions"
          :key="lang.code"
          :value="lang.code"
        >
          {{ lang.label }}
        </option>
      </select>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NativeLanguageSelector',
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
    /**
     * A language is a string ("uk") or an object ({value, text}).
     *
     * The list of languages comes from the form options (`langList`), and there
     * it may be objects — and then the language code has to be extracted from
     * it. The adapter used to assume that a language is a string and threw
     * "lang.toUpperCase is not a function" on every rendering of the
     * selector.
     */
    languageOptions() {
      return (this.languages ?? []).map((lang) => {
        const code = typeof lang === 'string' ? lang : (lang?.value ?? lang?.code ?? '');

        return {
          code: String(code ?? ''),
          label: this.getLanguageLabel(code),
        };
      });
    },
  },
  methods: {
    getLanguageLabel(lang) {
      const code = typeof lang === 'string' ? lang : (lang?.value ?? lang?.code ?? '');

      if (this.languageLabels && this.languageLabels[code]) {
        return this.languageLabels[code];
      }

      return code ? String(code).toUpperCase() : '';
    }
  }
};
</script>

<style scoped>
.language-selector-native {
  margin-bottom: 1rem;
}

.language-selector-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.language-label {
  font-weight: 500;
  font-size: 0.875rem;
  color: #374151;
  margin: 0;
}

.language-select {
  padding: 0.5rem 2rem 0.5rem 0.75rem;
  font-size: 0.875rem;
  font-family: inherit;
  color: #374151;
  background-color: #fff;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 0.5rem center;
  background-size: 1.5em 1.5em;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  cursor: pointer;
  appearance: none;
}

.language-select:hover {
  border-color: #9ca3af;
}

.language-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
</style>
