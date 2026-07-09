<template>
  <b-tabs
    :model-value="activeIndex"
    @update:model-value="$emit('select-tab', $event)"
  >
    <b-tab
      v-for="(tab, index) in tabs"
      :key="`tab_${index}`"
      :title="tab.title || tab.label || i18n.t('structure.tab', [index + 1])"
      :disabled="tab.disabled"
    >
      <slot :name="`tab-${index}`"></slot>
    </b-tab>
  </b-tabs>
</template>

<script>
import { BTabs, BTab } from 'bootstrap-vue-next';
import { useUiI18n } from '../../../../composables/useUiI18n';

export default {
  name: 'BootstrapVueNextTabsAdapter',
  components: {
    BTabs,
    BTab
  },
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
