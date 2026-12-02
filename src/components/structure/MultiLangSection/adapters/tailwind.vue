<template>
  <div class="language-selector-tailwind mb-4">
    <div class="border-b border-[color:var(--efi-color-border,#ddd)]">
      <nav class="flex flex-wrap -mb-px gap-2" role="tablist" :aria-label="listLabel || undefined">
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
          :class="[
            'inline-flex items-center gap-2 px-4 py-2 font-medium text-sm border-b-2 transition-colors',
            tab.lang === currentLanguage
              ? 'is-active border-[color:var(--efi-color-primary,#0066cc)] text-[color:var(--efi-color-primary,#0066cc)]'
              : 'border-transparent text-[color:var(--efi-color-text-muted,#666)] hover:text-[color:var(--efi-color-text,#333)] hover:border-[color:var(--efi-color-border-strong,#999)]'
          ]"
          @click="$emit('change', tab.lang)"
          @keydown="onKeydown"
        >
          {{ tab.label }}
        </button>
      </nav>
    </div>
  </div>
</template>

<script>
import { resolveTabs, onTabKeydown } from '../tabs';

export default {
  name: 'TailwindLanguageSelector',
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
    }
  },
  methods: {
    onKeydown(event) {
      onTabKeydown(event, this.languageTabs, this.currentLanguage, lang => this.$emit('change', lang));
    }
  }
};
</script>
