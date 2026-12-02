<template>
  <div class="tabs-wrapper-tailwind">
    <div class="border-b border-[color:var(--efi-color-border,#ddd)]">
      <nav class="flex -mb-px" role="tablist">
        <button
          v-for="(tab, index) in tabs"
          :key="`tab_${index}`"
          type="button"
          role="tab"
          :class="[
            'px-4 py-2 font-medium text-sm border-b-2 transition-colors',
            activeIndex === index
              ? 'border-[color:var(--efi-color-primary,#0066cc)] text-[color:var(--efi-color-primary,#0066cc)]'
              : 'border-transparent text-[color:var(--efi-color-text-muted,#666)] hover:text-[color:var(--efi-color-text,#333)] hover:border-[color:var(--efi-color-border-strong,#999)]'
          ]"
          :aria-selected="activeIndex === index"
          @click="$emit('select-tab', index)"
        >
          {{ tab.title || tab.label || i18n.t('structure.tab', [index + 1]) }}
        </button>
      </nav>
    </div>

    <div class="p-4">
      <div v-for="(tab, index) in tabs" v-show="activeIndex === index" :key="`panel_${index}`">
        <slot :name="`tab-${index}`"></slot>
      </div>
    </div>
  </div>
</template>

<script>
import { useUiI18n } from '../../../../composables/useUiI18n';

export default {
  name: 'TailwindTabsAdapter',
  props: {
    tabs: {
      type: Array,
      required: true
    },
    activeIndex: {
      type: Number,
      default: 0
    }
  },
  emits: ['select-tab'],
  setup() {
    return { i18n: useUiI18n() };
  }
};
</script>
