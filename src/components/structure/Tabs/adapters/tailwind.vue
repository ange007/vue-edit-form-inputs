<template>
  <div class="tabs-wrapper-tailwind">
    <!-- Tab navigation -->
    <div class="border-b border-gray-200">
      <nav class="flex -mb-px" role="tablist">
        <button
          v-for="(tab, index) in tabs"
          :key="`tab_${index}`"
          type="button"
          role="tab"
          :class="[
            'px-4 py-2 font-medium text-sm border-b-2 transition-colors',
            activeIndex === index
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
          :aria-selected="activeIndex === index"
          @click="$emit('select-tab', index)"
        >
          {{ tab.title || tab.label || i18n.t('structure.tab', [index + 1]) }}
        </button>
      </nav>
    </div>

    <!-- Tab content -->
    <div class="p-4">
      <div
        v-for="(tab, index) in tabs"
        v-show="activeIndex === index"
        :key="`panel_${index}`"
      >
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
