<template>
  <!-- Bootstrap's own tab markup (nav nav-tabs / nav-link / active): the host's Bootstrap CSS draws it. A bare
       <b-tab> without content (what this used to render) has no active state to show. -->
  <ul class="nav nav-tabs mb-3" role="tablist" :aria-label="listLabel || undefined">
    <li v-for="tab in languageTabs" :key="tab.lang" class="nav-item" role="presentation">
      <button
        :id="tab.id || undefined"
        type="button"
        role="tab"
        :data-lang="tab.lang"
        :aria-selected="tab.lang === currentLanguage ? 'true' : 'false'"
        :aria-controls="panelId || undefined"
        :aria-label="tab.ariaLabel"
        :title="tab.ariaLabel"
        :tabindex="tab.lang === currentLanguage ? 0 : -1"
        :class="['nav-link', 'd-inline-flex', 'align-items-center', 'gap-2', { active: tab.lang === currentLanguage }]"
        @click="$emit('change', tab.lang)"
        @keydown="onKeydown"
      >
        {{ tab.label }}
      </button>
    </li>
  </ul>
</template>

<script>
import { resolveTabs, onTabKeydown } from '../tabs';

export default {
  name: 'BootstrapVueNextLanguageSelector',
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
